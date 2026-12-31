import db from '../Config/Connection.js'
import collections from '../Config/Collection.js'

const EXPIRE_SECONDS = 10 * 60
const MAX_TRIES = 5

const otps = () => db.get().collection(collections.OTP)

export const insertOtp = async (email, otp, type, otpFor) => {
    await otps().createIndex({ "createdAt": 1 }, { expireAfterSeconds: EXPIRE_SECONDS }).catch((err) => {
        // 85: the index is there already with another time
        if (err.code !== 85) throw err
    })

    return otps().insertOne({
        createdAt: new Date(),
        email: email,
        otp: otp,
        type: type,
        for: otpFor,
        tries: 0
    })
}

// A code works once, and is thrown away after too many wrong tries
export const matchOtp = async ({ email, otp }, type, otpFor) => {
    if (typeof email !== 'string' || !['string', 'number'].includes(typeof otp)) return false

    let { value: saved } = await otps().findOneAndUpdate({
        email: email,
        type: type,
        for: otpFor
    }, { $inc: { tries: 1 } }, { returnDocument: 'after' })

    if (!saved) return false

    let right = saved.otp === String(otp) && saved.tries <= MAX_TRIES

    if (right || saved.tries >= MAX_TRIES) {
        let { deletedCount } = await otps().deleteOne({ _id: saved._id })
        return right && deletedCount === 1
    }

    return false
}
