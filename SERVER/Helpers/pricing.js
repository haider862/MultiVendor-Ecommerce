import db from '../Config/Connection.js'
import collections from '../Config/Collection.js'
import { ObjectId } from 'mongodb'

// Prices, quantities and coupons are always worked out here from the database.
// What the browser sends is only used to know which product, size and coupon is meant.

export const cleanQuantity = (quantity) => {
    let number = parseInt(quantity)
    return Number.isSafeInteger(number) && number > 0 ? number : 1
}

// Price of a product in the chosen size, or null when it can not be sold
export const productPrice = (product, size) => {
    if (!product || product.available !== 'true') return null

    let source = product
    if (Array.isArray(product.variant) && product.variant.length > 0) {
        source = product.variant.find((obj) => obj.size === size)
        if (!source) return null
    }

    let price = parseInt(source.price)
    let mrp = parseInt(source.mrp)
    if (!(price > 0)) return null

    return { price: price, mrp: mrp > 0 ? mrp : price, variantSize: source === product ? '' : source.size }
}

export const findPrice = async (proId, size) => {
    if (typeof proId !== 'string' || !ObjectId.isValid(proId)) return null

    let product = await db.get().collection(collections.PRODUCTS).findOne({ _id: new ObjectId(proId) })
    return productPrice(product, size)
}

// The discount saved for a coupon code. An unknown code gives no discount.
export const findDiscount = async (discount) => {
    let none = { min: 0, rate: 0 }
    if (!discount || typeof discount.code !== 'string') return none

    let cupon = await db.get().collection(collections.CUPONS).findOne({ code: discount.code.toUpperCase() })
    if (!cupon) return none

    let percent = parseFloat(cupon.discount)
    if (!(percent > 0 && percent < 100)) return none

    return { min: parseInt(cupon.min) || 0, rate: percent / 100 }
}

// Bring a saved cart in line with today's prices, and drop what can not be sold any more
export const refreshCart = async (userId) => {
    let carts = db.get().collection(collections.CART)
    let cart = await carts.findOne({ user: userId })
    if (!cart) return

    for (let item of cart.items || []) {
        let found = await findPrice(item.proId, item.variantSize)
        let match = { user: userId, items: { $elemMatch: { proId: item.proId, variantSize: item.variantSize } } }

        if (!found) {
            await carts.updateOne({ user: userId }, {
                $pull: { items: { proId: item.proId, variantSize: item.variantSize } }
            })
        } else {
            let quantity = cleanQuantity(item.quantity)
            if (item.price !== found.price || item.mrp !== found.mrp || item.quantity !== quantity) {
                await carts.updateOne(match, {
                    $set: { 'items.$.price': found.price, 'items.$.mrp': found.mrp, 'items.$.quantity': quantity }
                })
            }
        }
    }
}
