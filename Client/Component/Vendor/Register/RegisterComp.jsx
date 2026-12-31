import { useRouter } from 'next/router'
import React from 'react'
import { useState, useEffect } from 'react'
import Server from '../../../Config/Server'

function RegisterComp() {
    useEffect(() => {
        document.body.style.background = '#080710'
    }, [])

    const navigate = useRouter()

    const [formData, setFormData] = useState({
        adharName: '',
        adharNumber: '',
        email: '',
        number: '',
        panNumber: '',
        gstin: '',
        locality: '',
        pinCode: '',
        address: '',
        city: '',
        state: 'Dhaka',
        bankAccOwner: '',
        bankName: '',
        bankAccNumber: '',
        bankIFSC: '',
        bankBranchName: '',
        bankBranchNumber: '',
    })

    const numberLengthCheck = () => {
        if (![10, 13, 17].includes(formData.adharNumber.length)) {
            alert("NID Number Must 10, 13 or 17 Digit")
            return false
        } else if (formData.number.length !== 11) {
            alert("Mobile Number Must 11 Digit")
            return false
        } else if (formData.pinCode.length !== 4) {
            alert("Post Code Must 4 Digit")
            return false
        } else {
            return true
        }
    }

    const formHandle = (e) => {
        e.preventDefault()
        if (numberLengthCheck()) {
            console.log("ready")
            Server.post('/vendor/register', formData).then((res) => {
                if (res.data.found) {
                    alert('Vendor Already Found')
                } else {
                    alert('Vendor Successfully Requested')
                    navigate.push('/vendor/login')
                }
            }).catch((err) => {
                alert('Error')
            })
        }

    }
    return (
        <div className='RegisterComp'>
            <div className="background">
                <div className="shape" type="top"></div>
                <div className="shape" type="bottom"></div>

                <div className="registerForm">
                    <div className="inner">
                        <h3 type="title">Register Here</h3>
                        <form onSubmit={formHandle}>
                            <h6>User Details</h6>
                            <div aria-label='user-details'>
                                <div>
                                    <label>Name In NID Card</label>
                                    <input type="text" placeholder='Enter Name'
                                        value={formData.adharName} onInput={(e) => {
                                            setFormData({
                                                ...formData,
                                                adharName: e.target.value
                                            })
                                        }} required />
                                </div>
                                <div className='pt-3'>
                                    <label>NID Number</label>
                                    <input type="number" placeholder='Enter NID Number'
                                        value={formData.adharNumber} onInput={(e) => {
                                            setFormData({
                                                ...formData,
                                                adharNumber: e.target.value
                                            })
                                        }} required />
                                </div>
                                <div className='pt-3'>
                                    <label>Email</label>
                                    <input type="email" placeholder='Enter Email'
                                        value={formData.email} onInput={(e) => {
                                            setFormData({
                                                ...formData,
                                                email: e.target.value
                                            })
                                        }} required />
                                </div>
                                <div className='pt-3'>
                                    <label>Number</label>
                                    <input type="number" placeholder='Enter Number'
                                        value={formData.number} onInput={(e) => {
                                            setFormData({
                                                ...formData,
                                                number: e.target.value
                                            })
                                        }} required />
                                </div>
                                <div className='pt-3'>
                                    <label>Trade Licence Number</label>
                                    <input type="text" placeholder='Enter Trade Licence Number / Not Mandatory'
                                        value={formData.panNumber} onInput={(e) => {
                                            setFormData({
                                                ...formData,
                                                panNumber: e.target.value
                                            })
                                        }} />
                                </div>
                                <div className='pt-3'>
                                    <label>TIN / BIN Number</label>
                                    <input type="text" placeholder='Enter TIN or BIN / Not Mandatory'
                                        value={formData.gstin} onInput={(e) => {
                                            setFormData({
                                                ...formData,
                                                gstin: e.target.value
                                            })
                                        }} />
                                </div>
                            </div>

                            <h6 className='pt-3'>Address</h6>

                            <div aria-label='address'>
                                <div>
                                    <label>Locality</label>
                                    <input type="text" placeholder='Enter Locality'
                                        value={formData.locality} onInput={(e) => {
                                            setFormData({
                                                ...formData,
                                                locality: e.target.value
                                            })
                                        }} required />
                                </div>
                                <div className='pt-3'>
                                    <label>Post Code</label>
                                    <input type="number" placeholder='Enter Post Code'
                                        value={formData.pinCode} onInput={(e) => {
                                            setFormData({
                                                ...formData,
                                                pinCode: e.target.value
                                            })
                                        }} required />
                                </div>
                                <div className='pt-3'>
                                    <label>Address</label>
                                    <textarea placeholder='Enter Address'
                                        value={formData.address} onInput={(e) => {
                                            setFormData({
                                                ...formData,
                                                address: e.target.value
                                            })
                                        }} required />
                                </div>
                                <div className='pt-3'>
                                    <label>City/District/Town</label>
                                    <input type="text" placeholder='Enter City/District/Town'
                                        value={formData.city} onInput={(e) => {
                                            setFormData({
                                                ...formData,
                                                city: e.target.value
                                            })
                                        }} required />
                                </div>
                                <div className="pt-3">
                                    <label>Division</label>
                                    <select value={formData.state} onInput={(e) => {
                                        setFormData({
                                            ...formData,
                                            state: e.target.value
                                        })
                                    }} >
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

                            <h6 className='pt-3'>Account details</h6>

                            <div aria-label='account-details'>
                                <div>
                                    <label>Account Owner Name</label>
                                    <input type="text" placeholder='Enter Account Owner Name'
                                        value={formData.bankAccOwner} onInput={(e) => {
                                            setFormData({
                                                ...formData,
                                                bankAccOwner: e.target.value
                                            })
                                        }} required />
                                </div>
                                <div className='pt-3'>
                                    <label>Bank Name</label>
                                    <input type="text" placeholder='Enter Bank Name'
                                        value={formData.bankName} onInput={(e) => {
                                            setFormData({
                                                ...formData,
                                                bankName: e.target.value
                                            })
                                        }} required />
                                </div>
                                <div className='pt-3'>
                                    <label>Account Number</label>
                                    <input type="number" placeholder='Enter Account Number'
                                        value={formData.bankAccNumber} onInput={(e) => {
                                            setFormData({
                                                ...formData,
                                                bankAccNumber: e.target.value
                                            })
                                        }} required />
                                </div>
                                <div className='pt-3'>
                                    <label>Routing Number</label>
                                    <input type="text" placeholder='Enter Routing Number'
                                        value={formData.bankIFSC} onInput={(e) => {
                                            setFormData({
                                                ...formData,
                                                bankIFSC: e.target.value
                                            })
                                        }} required />
                                </div>
                                <div className='pt-3'>
                                    <label>Branch Name</label>
                                    <input type="text" placeholder='Enter Branch Name'
                                        value={formData.bankBranchName} onInput={(e) => {
                                            setFormData({
                                                ...formData,
                                                bankBranchName: e.target.value
                                            })
                                        }} required />
                                </div>
                                <div className='pt-3'>
                                    <label>Branch Number</label>
                                    <input type="number" placeholder='Enter Branch Number'
                                        value={formData.bankBranchNumber} onInput={(e) => {
                                            setFormData({
                                                ...formData,
                                                bankBranchNumber: e.target.value
                                            })
                                        }} required />
                                </div>
                            </div>

                            <div className="pt-4">
                                <button type='submit'>Register</button>
                            </div>
                        </form>
                        <button data-for="register" >Already a member ? <span onClick={() => {
                            navigate.push('/vendor/login')
                        }}>Login</span></button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default RegisterComp