import { useEffect, useState } from 'react'
import { Card, Table, Badge, Form, Button } from 'react-bootstrap'
import { reservationsApi, ordersApi } from '../../api'
const STATUSES=['PENDING','PREPARING','SERVED','COMPLETED','CANCELLED']
export default function AdminOrders(){
 const [orders,setOrders]=useState([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('')
 const load=async()=>{setLoading(true);setError('');try{const res=await reservationsApi.getAllAdmin();const reservations=res?.data?.reservations||[];setOrders(reservations.flatMap(r=>(r.orders||[]).map(o=>({...o,reservation_id:r._id,user_id:r.user_id,reservation_time:r.reservation_time}))))}catch(e){setError(e?.response?.data?.message||'Unable to load orders.')}finally{setLoading(false)}}
 useEffect(()=>{load()},[])
 const update=async(id,status)=>{try{await ordersApi.updateStatus(id,status);await load()}catch(e){setError(e?.response?.data?.message||'Could not update order status.')}}
 return <div><div className="d-flex flex-wrap justify-content-between align-items-center mb-4"><h2 className="section-title mb-0">Order Management</h2><Button size="sm" variant="outline-primary" onClick={load}>Refresh</Button></div><Card className="dr-card border-0"><Card.Body>{error&&<div className="alert alert-danger">{error}</div>}{loading?<p>Loading orders...</p>:<Table responsive hover className="align-middle mb-0"><thead className="table-light"><tr><th>Order ID</th><th>Reservation</th><th>Items</th><th>Total</th><th>Status</th><th>Update</th></tr></thead><tbody>{orders.map(o=><tr key={o._id}><td className="text-break">{o._id}</td><td className="text-break">{o.reservation_id}</td><td>{(o.items||[]).map(i=>i.quantity+' × '+(i.name||i.item_id)).join(', ')}</td><td>{Number(o.total_amount||0).toFixed(2)}</td><td><Badge bg="secondary">{o.status}</Badge></td><td><Form.Select size="sm" value={o.status} onChange={e=>update(o._id,e.target.value)} style={{minWidth:140}}>{STATUSES.map(s=><option key={s}>{s}</option>)}</Form.Select></td></tr>)}</tbody></Table>}{!loading&&orders.length===0&&<p className="text-muted mb-0">No orders have been placed yet.</p>}</Card.Body></Card></div>
}
