import React from 'react'
import { useState } from 'react'
import Server from '../../../Config/Server'

function CheckPinModal() {
    const [pin, setPin] = useState('')
    function formHandle(e) {
        e.preventDefault()
        if (pin.length !== 4) {
            alert("Post Code Must Four Digit")
        } else {
            Server.post('/users/checkPincode',{
                pin : pin
            }).then((data)=>{
                if(data.data){
                    alert('Delivery Available On Your Selected Post Code')
                }else{
                    alert('Delivery Not Available On Your Selected Post Code')
                }
            }).catch(()=>{
                alert("Facing an error")
            })
        }
    }
    return (
        <div className="modal fade" id="checkPinModal" tabIndex="-1" aria-hidden="true">
            <div className="modal-dialog">
                <div className="modal-content">
                    <div className="modal-body">
                        <div className='ExitBtn'>
                            <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>

                        <form onSubmit={formHandle}>
                            <div>
                                <input type="number" value={pin} onInput={(e) => {
                                    setPin(e.target.value)
                                }} placeholder='Enter Post Code' required />
                            </div>
                            <div>
                                <button btn-type="submit" type='submit'>check</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default CheckPinModal