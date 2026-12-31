import { useState, useEffect } from 'react'
import Server, { userAxios } from '../../../Config/Server'
import { useContext } from 'react'
import Loading from '../../Loading/Loading'
import ContentControl from '../../../ContentControl/ContentControl'
import { useRouter } from 'next/router'
import Modal from './Modal'

function CheckoutComp({
    amount, setAmount,
    amountOrg, OrderType, setOrderType,
    setDiscount, discount, setLogError,
    setLoading, loading, razorpayKey,
    savedAddress
}) {

    const [cuponErr, setCuponErr] = useState(false)

    const [cupon, setCupon] = useState('')

    const [width, setWidth] = useState(500)

    const { userLogged, setUserLogged, setLoginModal } = useContext(ContentControl)

    const navigate = useRouter()

    const [orderDetails, setOrderDetails] = useState({
        name: '',
        number: '',
        pin: '',
        locality: '',
        address: '',
        city: '',
        state: 'Dhaka',
        order: OrderType,
        email: userLogged.email,
        payType: 'cod',
        discount: discount
    })

    useEffect(() => {
        setWidth(window.innerWidth)
    }, [])

    useEffect(() => {
        window.addEventListener('resize', () => {
            setWidth(window.innerWidth)
        })
    })

    useEffect(() => {
        setOrderDetails(orderDetails => ({
            ...orderDetails,
            totalAmount: amount.totalPrice,
            discount: discount
        }))
    }, [amount])

    const razorpay = (data) => {
        var options = {
            "key": razorpayKey,
            "amount": data.totalAmount,
            "currency": "INR",
            "name": "Meghna Bazaar",
            "description": "Test Transaction",
            "order_id": data.razOrderId,
            "handler": function (response) {
                response.userId = data.userId
                setLoading(true)
                Server.post('/users/order-item-razorpay', {
                    razorpayRes: response,
                    order: orderDetails
                }).then(() => {
                    setLoading(false)
                    setOrderType(type => ({
                        ...type,
                        order: false,
                        type: '',
                        exAction: true,
                        exActionData: {
                            failed: false,
                            success: true
                        }
                    }))
                    navigate.push('/ordersuccess') // done page
                }).catch((data) => {
                    setLoading(false)
                    if (data.data === 'payment') {
                        alert("Payment Failed")
                    } else {
                        setOrderType(type => ({
                            ...type,
                            order: false,
                            type: '',
                            exAction: true,
                            exActionData: {
                                failed: true,
                                success: false
                            }
                        }))
                        navigate.push('/orderfailed') // fail page
                    }
                })

            }, "modal": {
                "ondismiss": function () {
                    console.log("cancelled")
                }
            },
            "prefill": {
                "name": userLogged.name,
                "email": userLogged.email,
                "contact": userLogged.number
            },
            "notes": {
                "address": "Razorpay Corporate Office"
            }
        };
        const paymentObject = new window.Razorpay(options);
        paymentObject.open();
        paymentObject.on('payment.failed', function (response) {
            console.log("Payment Failed")
        });
    }

    const checkoutForm = (e) => {
        e.preventDefault()

        if (orderDetails.pin.length === 4) {
            if (orderDetails.number.length === 11) {
                setLoading(true)
                Server.post('/users/checkPincode', {
                    pin: parseInt(orderDetails.pin)
                }).then((res) => {
                    if (res.data) {
                        if (orderDetails.payType === 'online') {
                            userAxios((server) => {
                                server.post('/users/createRazorpayPayment', {
                                    totalAmount: orderDetails.totalAmount
                                }).then((data) => {
                                    if (data.data.login) {
                                        setLoading(false)
                                        setUserLogged({ status: false })
                                        localStorage.removeItem('token')
                                        setLogError(true)
                                        setLoginModal(loginModal => ({
                                            ...loginModal,
                                            btn: true,
                                            member: true,
                                            active: true,
                                            forgot: false
                                        }))
                                    } else {
                                        setLoading(false)
                                        razorpay(data.data)
                                    }
                                }).catch(() => {
                                    alert("Error")
                                })
                            })
                        } else {
                            setLoading(true)
                            userAxios((server) => {
                                server.post('/users/order-item-cod', {
                                    order: orderDetails
                                }).then((res) => {
                                    setLoading(false)
                                    if (res.data.login) {
                                        setUserLogged({ status: false })
                                        localStorage.removeItem('token')
                                        setLogError(true)
                                        setLoginModal(loginModal => ({
                                            ...loginModal,
                                            btn: true,
                                            member: true,
                                            active: true,
                                            forgot: false
                                        }))
                                        return
                                    }
                                    setOrderType(type => ({
                                        ...type,
                                        order: false,
                                        type: '',
                                        exAction: true,
                                        exActionData: {
                                            failed: false,
                                            success: true
                                        }
                                    }))
                                    navigate.push('/ordersuccess') // done page
                                }).catch((data) => {
                                    setLoading(false)

                                    setOrderType(type => ({
                                        ...type,
                                        order: false,
                                        type: '',
                                        exAction: true,
                                        exActionData: {
                                            failed: true,
                                            success: false
                                        }
                                    }))
                                    navigate.push('/orderfailed') // fail page
                                })
                            })
                        }
                    } else {
                        setLoading(false)
                        alert("Delivery not available your selected post code")
                    }
                }).catch(() => {
                    setLoading(false)
                    alert("Error")
                })
            } else {
                alert("Mobile number must be 11 digits")
            }
        } else {
            alert("Post code must be 4 digits")
        }

    }

    return (
        <>
            {
                loading ? <Loading />
                    : (
                        <div className='CheckoutComp'>
                            {
                                savedAddress['saved'].length > 1 && (
                                    <Modal setOrderDetails={setOrderDetails} savedAddress={savedAddress} />
                                )
                            }

                            <form onSubmit={checkoutForm}>
                                <div className="container">
                                    {
                                        width > 767 && (
                                            <div className="desktop">

                                                <div className="leftDiv">
                                                    <div className='FormCard' style={{
                                                        paddingLeft: '2em', paddingRight: '2em',
                                                        paddingTop: '1.5em', paddingBottom: '1em'
                                                    }}>
                                                        {
                                                            savedAddress['saved'].length !== 0 && (
                                                                <div className="AddressCard">
                                                                    <div className='row'>
                                                                        <div className="col-9">
                                                                            <div>
                                                                                <h6 className='font-bold text-small'>{savedAddress['saved'][0].name} {savedAddress['saved'][0].number}</h6>
                                                                            </div>
                                                                            <div>
                                                                                <p className='text-small mb-1'>{savedAddress['saved'][0].address}, {savedAddress['saved'][0].locality}, {savedAddress['saved'][0].city}</p>
                                                                                <p className='text-small mb-1'>{savedAddress['saved'][0].state} - <span className='font-bold' >{savedAddress['saved'][0].pin}</span></p>
                                                                            </div>
                                                                        </div>
                                                                        <div className="col-3" style={{ textAlign: 'right' }}>
                                                                            <div className="row">
                                                                                <div className="col-12">
                                                                                    <button type='button' data-for="select"
                                                                                        onClick={() => {
                                                                                            setOrderDetails({
                                                                                                ...orderDetails,
                                                                                                name: savedAddress['saved'][0].name,
                                                                                                number: savedAddress['saved'][0].number,
                                                                                                pin: savedAddress['saved'][0].pin,
                                                                                                locality: savedAddress['saved'][0].locality,
                                                                                                address: savedAddress['saved'][0].address,
                                                                                                city: savedAddress['saved'][0].city,
                                                                                                state: savedAddress['saved'][0].state
                                                                                            })
                                                                                        }} >Select</button>
                                                                                </div>
                                                                                {
                                                                                    savedAddress['saved'].length > 1 && (
                                                                                        <div className='col-12'>
                                                                                            <button type='button' data-for="more"
                                                                                                data-bs-toggle="modal" data-bs-target="#addressModal"
                                                                                            >Show More</button>
                                                                                        </div>
                                                                                    )
                                                                                }
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            )
                                                        }
                                                    </div>
                                                    <div className='FormCard'>
                                                        <div className="row">
                                                            <div className="col-md-6 mb-3">
                                                                <input type="text" value={orderDetails.name} onInput={(e) => {
                                                                    setOrderDetails({
                                                                        ...orderDetails,
                                                                        name: e.target.value
                                                                    })
                                                                }} placeholder='Name' required />
                                                            </div>
                                                            <div className="col-md-6 mb-3">
                                                                <input type="number" value={orderDetails.number} onInput={(e) => {
                                                                    setOrderDetails({
                                                                        ...orderDetails,
                                                                        number: e.target.value
                                                                    })
                                                                }} placeholder='11-digit mobile number' required />
                                                            </div>
                                                            <div className="col-md-6 mb-3">
                                                                <input type="number" value={orderDetails.pin} onInput={(e) => {
                                                                    setOrderDetails({
                                                                        ...orderDetails,
                                                                        pin: e.target.value
                                                                    })
                                                                }} placeholder='Post code' required />
                                                            </div>
                                                            <div className="col-md-6 mb-3">
                                                                <input type="text" value={orderDetails.locality} onInput={(e) => {
                                                                    setOrderDetails({
                                                                        ...orderDetails,
                                                                        locality: e.target.value
                                                                    })
                                                                }} placeholder='Locality' required />
                                                            </div>
                                                            <div className="col-12 mb-3">
                                                                <textarea value={orderDetails.address} onInput={(e) => {
                                                                    setOrderDetails({
                                                                        ...orderDetails,
                                                                        address: e.target.value
                                                                    })
                                                                }} placeholder='Address (Area and Street)' cols="30" rows="10" required></textarea>
                                                            </div>
                                                            <div className="col-md-6 mb-3">
                                                                <input value={orderDetails.city} onInput={(e) => {
                                                                    setOrderDetails({
                                                                        ...orderDetails,
                                                                        city: e.target.value
                                                                    })
                                                                }} type="text" placeholder='City/District/Town' required />
                                                            </div>
                                                            <div className="col-md-6 mb-3">
                                                                <select value={orderDetails.state} onChange={(e) => {
                                                                    setOrderDetails({
                                                                        ...orderDetails,
                                                                        state: e.target.value
                                                                    })
                                                                }}>
                                                                    <option value="Dhaka">Dhaka</option>
                                                                    <option value="Chattogram">Chattogram</option>
                                                                    <option value="Rajshahi">Rajshahi</option>
                                                                    <option value="Khulna">Khulna</option>
                                                                    <option value="Barishal">Barishal</option>
                                                                    <option value="Sylhet">Sylhet</option>
                                                                    <option value="Rangpur">Rangpur</option>
                                                                    <option value="Mymensingh">Mymensingh</option>
                                                                </select>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="rightDiv">

                                                    <div className='CheckoutAmtCard'>
                                                        <div className='subDiv'>
                                                            <h6 className='UserGrayMain font-bold'>PRICE DETAILS</h6>
                                                        </div>
                                                        <div className='lastDiv'>
                                                            <div className='AmtDiv'>
                                                                <div>
                                                                    <p>Price</p>
                                                                    <p>Discount</p>
                                                                    <p>MRP</p>
                                                                    <h6 className='font-bold'>Total Amount</h6>
                                                                </div>

                                                                <div>
                                                                    <p>৳ {amount.totalPrice}</p>
                                                                    <p>৳ {amount.totalDiscount}</p>
                                                                    <p>৳ {amount.totalMrp}</p>
                                                                    <h6 className='font-bold'>৳ {amount.totalPrice}</h6>
                                                                </div>

                                                            </div>
                                                        </div>

                                                        <div className='cuponInDiv'>
                                                            <input type="text" value={cupon} onInput={(e) => {
                                                                setCupon(e.target.value)
                                                                if (e.target.value.length < 5) {
                                                                    if (e.target.value.length > 0) {
                                                                        setCuponErr(true)
                                                                        setAmount(amountOrg)
                                                                        setDiscount({
                                                                            min: 0,
                                                                            discount: 0
                                                                        })
                                                                    } else {
                                                                        setAmount(amountOrg)
                                                                        setDiscount({
                                                                            min: 0,
                                                                            discount: 0
                                                                        })
                                                                        setCuponErr(false)
                                                                    }
                                                                } else {
                                                                    setAmount(amountOrg)
                                                                    setDiscount({
                                                                        min: 0,
                                                                        discount: 0
                                                                    })

                                                                    Server.get('/users/findCupon', {
                                                                        params: {
                                                                            code: e.target.value
                                                                        }
                                                                    }).then((res) => {

                                                                        setDiscount(res.data)

                                                                        if (OrderType.type === 'cart') {

                                                                            userAxios((server) => {
                                                                                server.get('/users/getCartTotalPriceCheckout', {
                                                                                    params: {
                                                                                        discount: res.data
                                                                                    }
                                                                                }).then((response) => {
                                                                                    if (response.data.login) {
                                                                                        setLoading(false)
                                                                                        setUserLogged({ status: false })
                                                                                        localStorage.removeItem('token')
                                                                                        setLogError(true)
                                                                                        setLoginModal(loginModal => ({
                                                                                            ...loginModal,
                                                                                            btn: true,
                                                                                            member: true,
                                                                                            active: true,
                                                                                            forgot: false
                                                                                        }))
                                                                                    } else {
                                                                                        if (response.data['amount'].totalPrice > 0) {
                                                                                            setAmount(response.data['amount'])
                                                                                            setCuponErr(false)
                                                                                        }
                                                                                    }
                                                                                }).catch((err) => {
                                                                                    setCuponErr(true)
                                                                                })
                                                                            })

                                                                        } else {

                                                                            userAxios((server) => {
                                                                                server.get('/users/getTotalPriceProduct', {
                                                                                    params: {
                                                                                        proId: OrderType.proId,
                                                                                        quantity: OrderType.quantity,
                                                                                        discount: res.data,
                                                                                        buyDetails: OrderType.buyDetails
                                                                                    }
                                                                                }).then((response) => {
                                                                                    if (response.data.login) {
                                                                                        setLoading(false)
                                                                                        setUserLogged({ status: false })
                                                                                        localStorage.removeItem('token')
                                                                                        setLogError(true)
                                                                                        setLoginModal(loginModal => ({
                                                                                            ...loginModal,
                                                                                            btn: true,
                                                                                            member: true,
                                                                                            active: true,
                                                                                            forgot: false
                                                                                        }))
                                                                                    } else {
                                                                                        if (response.data['amount'].totalPrice > 0) {
                                                                                            setAmount(response.data['amount'])
                                                                                            setCuponErr(false)
                                                                                        }
                                                                                    }
                                                                                }).catch((err) => {
                                                                                    setCuponErr(true)
                                                                                })
                                                                            })

                                                                        }

                                                                    }).catch(() => {
                                                                        console.log("ERR")
                                                                        setCuponErr(true)
                                                                    })
                                                                }
                                                            }} placeholder='Cupon Code' />

                                                            {
                                                                cuponErr && <label className='text-small' style={{ color: 'red' }}>Cupon not valid</label>
                                                            }

                                                        </div>

                                                        <div className="wrapper">
                                                            <div className="row">
                                                                <div className="col-6">
                                                                    <input type="radio" id="option-1"
                                                                        value='cod' checked={orderDetails.payType === 'cod'}
                                                                        onChange={(e) => {
                                                                            setOrderDetails({
                                                                                ...orderDetails,
                                                                                payType: e.target.value
                                                                            })
                                                                        }} />

                                                                    <div className="BtnDiv" onClick={() => {
                                                                        setOrderDetails({
                                                                            ...orderDetails,
                                                                            payType: 'cod'
                                                                        })
                                                                    }}>
                                                                        <label>COD</label>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className='orderBtnDiv'>
                                                            <button type='submit' className='orderBtn'>place order</button>
                                                        </div>

                                                    </div>

                                                </div>
                                            </div>
                                        )
                                    }

                                    {
                                        width <= 767 && (
                                            <div className="Mobile">
                                                <div className='FormCard' style={{
                                                    paddingLeft: '1em', paddingRight: '1em',
                                                    paddingTop: '1.5em', paddingBottom: '1em'
                                                }}>
                                                    {
                                                        savedAddress['saved'].length !== 0 && (
                                                            <div className="AddressCard">
                                                                <div className='row'>
                                                                    <div className="col-7">
                                                                        <div>
                                                                            <h6 className='font-bold text-small'>{savedAddress['saved'][0].name} {savedAddress['saved'][0].number}</h6>
                                                                        </div>
                                                                        <div>
                                                                            <p className='text-small mb-1'>{savedAddress['saved'][0].address}, {savedAddress['saved'][0].locality}, {savedAddress['saved'][0].city}</p>
                                                                            <p className='text-small mb-1'>{savedAddress['saved'][0].state} - <span className='font-bold' >{savedAddress['saved'][0].pin}</span></p>
                                                                        </div>
                                                                    </div>
                                                                    <div className="col-5" style={{ textAlign: 'right' }}>
                                                                        <div className="row">
                                                                            <div className="col-12">
                                                                                <button type='button' data-for="select"
                                                                                    onClick={() => {
                                                                                        setOrderDetails({
                                                                                            ...orderDetails,
                                                                                            name: savedAddress['saved'][0].name,
                                                                                            number: savedAddress['saved'][0].number,
                                                                                            pin: savedAddress['saved'][0].pin,
                                                                                            locality: savedAddress['saved'][0].locality,
                                                                                            address: savedAddress['saved'][0].address,
                                                                                            city: savedAddress['saved'][0].city,
                                                                                            state: savedAddress['saved'][0].state
                                                                                        })
                                                                                    }} >Select</button>
                                                                            </div>
                                                                            {
                                                                                savedAddress['saved'].length > 1 && (
                                                                                    <div className='col-12'>
                                                                                        <button type='button' data-for="more"
                                                                                            data-bs-toggle="modal" data-bs-target="#addressModal"
                                                                                        >Show More</button>
                                                                                    </div>
                                                                                )
                                                                            }
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        )
                                                    }
                                                </div>
                                                <div className='FormCard'>
                                                    <div className="row">
                                                        <div className="col-md-6 mb-3">
                                                            <input type="text" value={orderDetails.name} onInput={(e) => {
                                                                setOrderDetails({
                                                                    ...orderDetails,
                                                                    name: e.target.value
                                                                })
                                                            }} placeholder='Name' required />
                                                        </div>
                                                        <div className="col-md-6 mb-3">
                                                            <input type="number" value={orderDetails.number} onInput={(e) => {
                                                                setOrderDetails({
                                                                    ...orderDetails,
                                                                    number: e.target.value
                                                                })
                                                            }} placeholder='11-digit mobile number' required />
                                                        </div>
                                                        <div className="col-md-6 mb-3">
                                                            <input type="number" value={orderDetails.pin} onInput={(e) => {
                                                                setOrderDetails({
                                                                    ...orderDetails,
                                                                    pin: e.target.value
                                                                })
                                                            }} placeholder='Post code' required />
                                                        </div>
                                                        <div className="col-md-6 mb-3">
                                                            <input type="text" value={orderDetails.locality} onInput={(e) => {
                                                                setOrderDetails({
                                                                    ...orderDetails,
                                                                    locality: e.target.value
                                                                })
                                                            }} placeholder='Locality' required />
                                                        </div>
                                                        <div className="col-12 mb-3">
                                                            <textarea value={orderDetails.address} onInput={(e) => {
                                                                setOrderDetails({
                                                                    ...orderDetails,
                                                                    address: e.target.value
                                                                })
                                                            }} placeholder='Address (Area and Street)' cols="30" rows="10" required></textarea>
                                                        </div>
                                                        <div className="col-md-6 mb-3">
                                                            <input value={orderDetails.city} onInput={(e) => {
                                                                setOrderDetails({
                                                                    ...orderDetails,
                                                                    city: e.target.value
                                                                })
                                                            }} type="text" placeholder='City/District/Town' required />
                                                        </div>
                                                        <div className="col-md-6 mb-3">
                                                            <select value={orderDetails.state} onChange={(e) => {
                                                                setOrderDetails({
                                                                    ...orderDetails,
                                                                    state: e.target.value
                                                                })
                                                            }}>
                                                                <option value="Dhaka">Dhaka</option>
                                                                <option value="Chattogram">Chattogram</option>
                                                                <option value="Rajshahi">Rajshahi</option>
                                                                <option value="Khulna">Khulna</option>
                                                                <option value="Barishal">Barishal</option>
                                                                <option value="Sylhet">Sylhet</option>
                                                                <option value="Rangpur">Rangpur</option>
                                                                <option value="Mymensingh">Mymensingh</option>
                                                            </select>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className='CheckoutAmtCard'>
                                                    <div className='subDiv'>
                                                        <h6 className='UserGrayMain font-bold'>PRICE DETAILS</h6>
                                                    </div>
                                                    <div className='lastSub'>
                                                        <div className='AmtDiv'>
                                                            <div>
                                                                <p>Price </p>
                                                                <p>Discount</p>
                                                                <p>MRP </p>
                                                                <h6 className='font-bold'>Total Amount</h6>
                                                            </div>

                                                            <div>
                                                                <p>৳ {amount.totalPrice}</p>
                                                                <p>৳ {amount.totalDiscount}</p>
                                                                <p>৳ {amount.totalMrp}</p>
                                                                <h6 className='font-bold'>৳ {amount.totalPrice}</h6>
                                                            </div>

                                                        </div>
                                                    </div>

                                                    <div className='cuponInDiv'>
                                                        <input type="text" value={cupon} onInput={(e) => {
                                                            setCupon(e.target.value)
                                                            if (e.target.value.length < 5) {
                                                                if (e.target.value.length > 0) {
                                                                    setCuponErr(true)
                                                                    setAmount(amountOrg)
                                                                    setDiscount({
                                                                        min: 0,
                                                                        discount: 0
                                                                    })
                                                                } else {
                                                                    setAmount(amountOrg)
                                                                    setDiscount({
                                                                        min: 0,
                                                                        discount: 0
                                                                    })
                                                                    setCuponErr(false)
                                                                }
                                                            } else {
                                                                setAmount(amountOrg)
                                                                setDiscount({
                                                                    min: 0,
                                                                    discount: 0
                                                                })

                                                                Server.get('/users/findCupon', {
                                                                    params: {
                                                                        code: e.target.value
                                                                    }
                                                                }).then((res) => {

                                                                    setDiscount(res.data)

                                                                    if (OrderType.type === 'cart') {

                                                                        userAxios((server) => {
                                                                            server.get('/users/getCartTotalPriceCheckout', {
                                                                                params: {
                                                                                    discount: res.data
                                                                                }
                                                                            }).then((response) => {
                                                                                if (response.data.login) {
                                                                                    setLoading(false)
                                                                                    setUserLogged({ status: false })
                                                                                    localStorage.removeItem('token')
                                                                                    setLogError(true)
                                                                                    setLoginModal(loginModal => ({
                                                                                        ...loginModal,
                                                                                        btn: true,
                                                                                        member: true,
                                                                                        active: true,
                                                                                        forgot: false
                                                                                    }))
                                                                                } else {
                                                                                    if (response.data['amount'].totalPrice > 0) {
                                                                                        setAmount(response.data['amount'])
                                                                                        setCuponErr(false)
                                                                                    }
                                                                                }

                                                                            }).catch((err) => {
                                                                                setCuponErr(true)
                                                                            })
                                                                        })

                                                                    } else {

                                                                        userAxios((server) => {
                                                                            server.get('/users/getTotalPriceProduct', {
                                                                                params: {
                                                                                    proId: OrderType.proId,
                                                                                    quantity: OrderType.quantity,
                                                                                    discount: res.data
                                                                                }
                                                                            }).then((response) => {
                                                                                if (response.data.login) {
                                                                                    setLoading(false)
                                                                                    setUserLogged({ status: false })
                                                                                    localStorage.removeItem('token')
                                                                                    setLogError(true)
                                                                                    setLoginModal(loginModal => ({
                                                                                        ...loginModal,
                                                                                        btn: true,
                                                                                        member: true,
                                                                                        active: true,
                                                                                        forgot: false
                                                                                    }))
                                                                                } else {
                                                                                    if (response.data['amount'].totalPrice > 0) {
                                                                                        setAmount(response.data['amount'])
                                                                                        setCuponErr(false)
                                                                                    }
                                                                                }
                                                                            }).catch((err) => {
                                                                                setCuponErr(true)
                                                                            })
                                                                        })

                                                                    }

                                                                }).catch(() => {
                                                                    console.log("ERR")
                                                                    setCuponErr(true)
                                                                })
                                                            }
                                                        }} placeholder='Cupon Code' />
                                                        {
                                                            cuponErr && <label className='text-small' style={{ color: 'red' }}>Cupon not valid</label>
                                                        }
                                                    </div>

                                                    <div className="wrapper">
                                                        <div className="row">
                                                            <div className="col-6">
                                                                <input type="radio" id="option-1"
                                                                    value='cod' checked={orderDetails.payType === 'cod'}
                                                                    onChange={(e) => {
                                                                        setOrderDetails({
                                                                            ...orderDetails,
                                                                            payType: e.target.value
                                                                        })
                                                                    }} />

                                                                <div className="BtnDiv" onClick={() => {
                                                                    setOrderDetails({
                                                                        ...orderDetails,
                                                                        payType: 'cod'
                                                                    })
                                                                }}>
                                                                    <label>COD</label>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>

                                                </div>

                                            </div>
                                        )
                                    }
                                </div>

                                {
                                    width <= 767 && (
                                        <div className='CheckoutAmtCardFixed'>
                                            <div className='container'>
                                                <div className="MainDiv">
                                                    <div>
                                                        <h6 className='font-bold UserGrayMain'><small><del>৳ {amount.totalMrp}</del></small></h6>
                                                        <h6 className='font-bold UserBlackMain'>৳ {amount.totalPrice}</h6>
                                                    </div>

                                                    <div>
                                                        <button type='submit' className='orderBtn'>place order</button>

                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                }
                            </form>
                        </div >
                    )
            }
        </>
    )
}

export default CheckoutComp