// ⚠️ CODE MẪU "TRƯỚC REFACTOR" — cố tình viết sai convention để làm bài tập 2.
// Không lint/format file này (xem .prettierignore & eslint ignores).
import './ProductTable.css'
import React, {useState,useEffect} from "react"

export default function ProductTable(props){
  const [d,setD]=useState([])
  const [l,setL]=useState(true)
  const [err,setErr]=useState(null)
  const [q,setQ]=useState("")
  const [s,setS]=useState("1")
  const [p,setP]=useState(1)

  // useEffect
  useEffect(()=>{
    fetch("https://dummyjson.com/products?limit=100&select=title,price,rating,stock,category").then(r=>r.json()).then(res=>{
      console.log(res)
      setD(res.products) // set data
      setL(false)
    }).catch(e=>{setErr(e.message);setL(false)})
  },[])

  // tính toán data
  let data = d.filter(x=>x.title.toLowerCase().indexOf(q.toLowerCase())!=-1)
  if(s=="1") data = data.sort((a,b)=>a.price-b.price)
  if(s=="2") data = data.sort((a,b)=>b.price-a.price)
  if(s=="3") data = data.sort((a,b)=>b.rating-a.rating)
  // const old = d.filter(x => x.stock > 0)
  // data = old
  let total = Math.ceil(data.length/10)
  let rows = data.slice((p-1)*10,p*10)

  return <div className="pt">
    <h2>{props.title}</h2>
    <div className="pt-bar">
      <input value={q} onChange={e=>{setQ(e.target.value);setP(1)}} placeholder="Tìm..." />
      <select value={s} onChange={e=>setS(e.target.value)}>
        <option value="1">Giá tăng</option><option value="2">Giá giảm</option><option value="3">Đánh giá</option>
      </select>
    </div>
    {l ? <p>Loading...</p> : err ? <p style={{color:'red'}}>{err}</p> : rows.length==0 ? <p>Không có</p> :
    <table>
      <thead><tr><th>#</th><th>Tên</th><th>Danh mục</th><th>Giá</th><th>Đánh giá</th><th>Kho</th></tr></thead>
      <tbody>
        {rows.map((x,i)=><tr key={i} style={{background: x.stock<10 ? '#fff4e5' : 'white'}}>
          <td>{(p-1)*10+i+1}</td><td>{x.title}</td><td>{x.category}</td><td>${x.price.toFixed(2)}</td><td>{x.rating}</td><td>{x.stock<10 ? x.stock+' (sắp hết)' : x.stock}</td>
        </tr>)}
      </tbody>
    </table>}
    <div className="pt-pg">
      <button disabled={p==1} onClick={()=>setP(p-1)}>Trước</button>
      <span> {p}/{total} </span>
      <button disabled={p==total||total==0} onClick={()=>setP(p+1)}>Sau</button>
    </div>
  </div>
}
