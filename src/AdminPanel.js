import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

const MySwal = withReactContent(Swal);
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

function AdminPanel() {
  // --- Auth State ---
  const [isAuthenticated, setIsAuthenticated] = useState(
    localStorage.getItem('adminToken') === 'true'
  );
  const [passwordInput, setPasswordInput] = useState('');
  
  // --- Data States ---
  const [docs, setDocs] = useState([]);
  const [visitLogs, setVisitLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // --- Filter States (แยกกันชัดเจน) ---
  // 1. สำหรับตารางเอกสาร (Table Filter)
  const [tableSearchTerm, setTableSearchTerm] = useState('');
  const [tableMonth, setTableMonth] = useState('');
  const [tableYear, setTableYear] = useState('');

  // 2. สำหรับกราฟสถิติ (Stats Filter) [เพิ่มใหม่]
  const [statsMonth, setStatsMonth] = useState((new Date().getMonth() + 1).toString()); // ค่าเริ่มต้น: เดือนปัจจุบัน
  const [statsYear, setStatsYear] = useState((new Date().getFullYear() + 543).toString()); // ค่าเริ่มต้น: ปีปัจจุบัน

  // --- Form States ---
  const [formType, setFormType] = useState('person');
  const [formData, setFormData] = useState({ 
    businessName: '', 
    idNumber: '', 
    details: '' 
  });

  // --- Initial Load ---
  useEffect(() => {
    if (isAuthenticated) {
      fetchDocs();
      fetchVisitLogs();
      // ตั้งค่าเริ่มต้นปีให้ตารางเอกสาร
      setTableYear((new Date().getFullYear() + 543).toString());
    }
  }, [isAuthenticated]);

  // ==============================
  // 🔐 Authentication & API
  // ==============================
  const handleLogin = (e) => {
    e.preventDefault();
    if (passwordInput === '005178') {
      setIsAuthenticated(true);
      localStorage.setItem('adminToken', 'true');
      MySwal.fire({
        toast: true, position: 'top-end', icon: 'success', 
        title: 'เข้าสู่ระบบสำเร็จ', showConfirmButton: false, timer: 1500
      });
    } else {
      MySwal.fire({ icon: 'error', title: 'รหัสผ่านไม่ถูกต้อง', confirmButtonColor: '#4338ca' });
      setPasswordInput('');
    }
  };

  const handleLogout = () => {
    MySwal.fire({
      title: 'ออกจากระบบ?',
      icon: 'question', showCancelButton: true, confirmButtonColor: '#d33', confirmButtonText: 'ออก', cancelButtonText: 'ยกเลิก'
    }).then((res) => { if (res.isConfirmed) { setIsAuthenticated(false); localStorage.removeItem('adminToken'); }});
  };

  const fetchDocs = async () => { try { const res = await axios.get(`${API_URL}/docs`); setDocs(res.data); } catch (err) { console.error(err); } };
  const fetchVisitLogs = async () => { try { const res = await axios.get(`${API_URL}/visit-logs`); setVisitLogs(res.data); } catch (err) { console.error(err); } };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const payload = {
        businessName: formData.businessName, details: formData.details,
        nationalId: formType === 'person' ? formData.idNumber : null,
        companyRegistrationNumber: formType === 'company' ? formData.idNumber : null
    };
    try {
      await axios.post(`${API_URL}/create-doc`, payload);
      MySwal.fire({ icon: 'success', title: 'บันทึกเรียบร้อย', showConfirmButton: false, timer: 1500 });
      setFormData({ businessName: '', idNumber: '', details: '' });
      fetchDocs();
    } catch (err) { MySwal.fire('Error', 'บันทึกไม่สำเร็จ', 'error'); } finally { setLoading(false); }
  };

  const handleStatusChange = async (doc, newStatus) => {
    const result = await MySwal.fire({ title: 'ยืนยันเปลี่ยนสถานะ?', text: `เป็น "${newStatus}"`, icon: 'question', showCancelButton: true, confirmButtonText: 'ยืนยัน', confirmButtonColor: '#4338ca' });
    if (!result.isConfirmed) return;
    const idToSend = doc.nationalId || doc.companyRegistrationNumber;
    try { await axios.post(`${API_URL}/update-status`, { nationalId: idToSend, newStatus }); fetchDocs(); } 
    catch (err) { MySwal.fire('Error', 'อัปเดตไม่สำเร็จ', 'error'); }
  };

  const handleDelete = async (id) => {
      const result = await MySwal.fire({ title: 'ลบเอกสาร?', text: "กู้คืนไม่ได้นะ", icon: 'warning', showCancelButton: true, confirmButtonColor: '#d33', confirmButtonText: 'ลบเลย' });
      if (result.isConfirmed) { try { await axios.delete(`${API_URL}/delete-doc/${id}`); fetchDocs(); MySwal.fire('Deleted!', 'ลบแล้ว', 'success'); } catch (err) { MySwal.fire('Error', 'ลบพลาด', 'error'); } }
  };

  // ==============================
  // 🔍 Logic การคำนวณและกรอง (แยกส่วนกัน)
  // ==============================
  
  // 1. Helper สร้าง Dropdown
  const currentYear = new Date().getFullYear() + 543;
  const years = [currentYear + 1, currentYear, currentYear - 1, currentYear - 2];
  const months = [
      { id: '1', name: 'มกราคม' }, { id: '2', name: 'กุมภาพันธ์' }, { id: '3', name: 'มีนาคม' },
      { id: '4', name: 'เมษายน' }, { id: '5', name: 'พฤษภาคม' }, { id: '6', name: 'มิถุนายน' },
      { id: '7', name: 'กรกฎาคม' }, { id: '8', name: 'สิงหาคม' }, { id: '9', name: 'กันยายน' },
      { id: '10', name: 'ตุลาคม' }, { id: '11', name: 'พฤศจิกายน' }, { id: '12', name: 'ธันวาคม' },
  ];

  // 2. คำนวณยอดผู้เข้าชม (ใช้ statsMonth/statsYear)
  const calculateVisitorStats = () => {
      // แปลงปี พ.ศ. กลับเป็น ค.ศ. เพื่อเทียบกับ timestamp
      const targetYearAD = parseInt(statsYear) - 543;
      const targetMonthIndex = parseInt(statsMonth) - 1;

      // ยอดเดือนที่เลือก
      const countMonth = visitLogs.filter(log => {
          const d = new Date(log.timestamp);
          return d.getFullYear() === targetYearAD && d.getMonth() === targetMonthIndex;
      }).length;

      // ยอดปีที่เลือก (ทั้งปี)
      const countYear = visitLogs.filter(log => {
          const d = new Date(log.timestamp);
          return d.getFullYear() === targetYearAD;
      }).length;

      return { countMonth, countYear };
  };

  const { countMonth: visitorMonthCount, countYear: visitorYearCount } = calculateVisitorStats();

  // 3. กรองเอกสารในตาราง (ใช้ tableMonth/tableYear)
  const filteredDocs = docs.filter(doc => {
      const term = tableSearchTerm.toLowerCase();
      const matchesSearch = doc.businessName?.toLowerCase().includes(term) || 
                            doc.nationalId?.includes(term) || 
                            doc.companyRegistrationNumber?.includes(term);
      if (!matchesSearch) return false;

      const dDate = new Date(doc.updatedAt);
      const dMonth = dDate.getMonth() + 1; 
      const dYear = dDate.getFullYear() + 543;

      const matchesMonth = tableMonth ? dMonth === parseInt(tableMonth) : true;
      const matchesYear = tableYear ? dYear === parseInt(tableYear) : true;

      return matchesMonth && matchesYear;
  });

  const getStatusColorStyle = (status) => {
    if (status === 'พิจารณาอนุมัติแล้ว') return 'bg-green-100 text-green-800 border-green-200';
    if (status === 'ต่อประกอบการก่อนวันสิ้นอายุ 60 วัน') return 'bg-red-100 text-red-800 border-red-200';
    if (status === 'ขอเอกสารเพิ่มเติม') return 'bg-amber-100 text-amber-800 border-amber-200';
    if (status === 'รอตรวจสถานที่จอดรถ' || status === 'รอประชุมคณะกรรมการฯ') return 'bg-blue-100 text-blue-800 border-blue-200';
    return 'bg-indigo-100 text-indigo-800 border-indigo-200';
  };

  if (!isAuthenticated) return (/* Login UI เดิม (ย่อไว้) */ 
    <div className="min-h-screen flex items-center justify-center bg-gray-100 font-sans"><div className="max-w-md w-full bg-white rounded-xl shadow-2xl p-8 border-t-4 border-indigo-900"><form onSubmit={handleLogin} className="space-y-4"><h2 className="text-2xl font-bold text-center mb-6 text-indigo-900">เข้าสู่ระบบเจ้าหน้าที่</h2><input type="password" value={passwordInput} onChange={e=>setPasswordInput(e.target.value)} className="w-full p-3 border rounded text-center" placeholder="รหัสผ่าน" /><button className="w-full bg-indigo-800 text-white p-3 rounded">ยืนยัน</button></form></div></div>
  );

  return (
    <div className="min-h-screen bg-gray-100 font-sans">
      <nav className="bg-indigo-900 shadow-lg border-b-4 border-amber-500 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 h-16 flex justify-between items-center">
            <div className="flex items-center text-white font-bold text-xl">
                <span className="bg-white text-indigo-900 p-1 rounded-full mr-3 border-2 border-amber-400">🚛</span>
                ระบบจัดการเอกสารขนส่ง
            </div>
            <button onClick={handleLogout} className="text-sm bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded shadow-sm border border-red-800">ออกจากระบบ</button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        
        {/* --- [ส่วนใหม่] แถบเลือกช่วงเวลาสำหรับสถิติ --- */}
        <div className="flex flex-col sm:flex-row justify-between items-center mb-4 gap-4">
            <h2 className="text-lg font-bold text-gray-700 flex items-center">
               <span className="bg-amber-100 text-amber-700 p-1.5 rounded-md mr-2">📊</span> 
               ภาพรวมสถิติ (Dashboard)
            </h2>
            <div className="flex gap-2 items-center bg-white p-2 rounded-lg shadow-sm border border-gray-200">
                <span className="text-xs font-bold text-gray-500 uppercase px-2">เลือกช่วงเวลา:</span>
                <select className="p-1.5 rounded border border-gray-300 text-sm focus:border-amber-500 outline-none" value={statsMonth} onChange={(e) => setStatsMonth(e.target.value)}>
                    {months.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
                <select className="p-1.5 rounded border border-gray-300 text-sm focus:border-amber-500 outline-none" value={statsYear} onChange={(e) => setStatsYear(e.target.value)}>
                    {years.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
            </div>
        </div>

        {/* --- STATS CARDS (ค่าเปลี่ยนตาม Dropdown ข้างบน) --- */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-sm border-l-4 border-amber-500 p-5">
                <div className="flex justify-between items-start">
                    <div>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">ผู้เข้าชม ({months[parseInt(statsMonth)-1]?.name})</p>
                        <p className="text-3xl font-bold text-gray-800 mt-1">{visitorMonthCount.toLocaleString()}</p>
                    </div>
                    <div className="bg-amber-100 p-2 rounded-lg text-amber-600"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg></div>
                </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border-l-4 border-orange-500 p-5">
                <div className="flex justify-between items-start">
                    <div>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">ผู้เข้าชม (ปี {statsYear})</p>
                        <p className="text-3xl font-bold text-gray-800 mt-1">{visitorYearCount.toLocaleString()}</p>
                    </div>
                    <div className="bg-orange-100 p-2 rounded-lg text-orange-600"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg></div>
                </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border-l-4 border-indigo-500 p-5">
                <div className="flex justify-between items-start">
                    <div>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">เอกสารทั้งหมด</p>
                        <p className="text-3xl font-bold text-gray-800 mt-1">{docs.length}</p>
                    </div>
                    <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg></div>
                </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border-l-4 border-purple-500 p-5">
                <div className="flex justify-between items-start">
                    <div>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">รอตรวจสอบ</p>
                        <p className="text-3xl font-bold text-purple-600 mt-1">{docs.filter(d => !d.status.includes('อนุมัติ')).length}</p>
                    </div>
                    <div className="bg-purple-100 p-2 rounded-lg text-purple-600"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg></div>
                </div>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* --- LEFT: FORM --- */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-md overflow-hidden border-t-4 border-purple-600 sticky top-24">
              <div className="bg-purple-50 px-6 py-4 border-b border-purple-100 font-bold text-purple-900">บันทึกรับเรื่องใหม่</div>
              <div className="p-6">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">ชื่อผู้ประกอบการ *</label>
                    <input type="text" className="w-full p-2 border-2 border-gray-300 rounded focus:border-purple-500 outline-none" placeholder="เช่น บจก. ขนส่งไทยใจดี" value={formData.businessName} onChange={e => setFormData({...formData, businessName: e.target.value})} required />
                  </div>
                  <div className="flex space-x-4">
                        <label className={`flex items-center space-x-2 cursor-pointer p-2 rounded border ${formType === 'person' ? 'bg-indigo-50 border-indigo-500 text-indigo-700' : 'border-gray-200'}`}>
                            <input type="radio" name="type" checked={formType === 'person'} onChange={() => setFormType('person')} className="text-indigo-600 focus:ring-indigo-500"/> <span>บุคคล</span>
                        </label>
                        <label className={`flex items-center space-x-2 cursor-pointer p-2 rounded border ${formType === 'company' ? 'bg-indigo-50 border-indigo-500 text-indigo-700' : 'border-gray-200'}`}>
                            <input type="radio" name="type" checked={formType === 'company'} onChange={() => setFormType('company')} className="text-indigo-600 focus:ring-indigo-500"/> <span>นิติบุคคล</span>
                        </label>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">{formType === 'person' ? 'เลขบัตรฯ' : 'เลขนิติฯ'} (13 หลัก) *</label>
                    <input type="text" className="w-full p-2 border-2 border-gray-300 rounded focus:border-purple-500 outline-none font-mono" placeholder="X-XXXX-XXXXX-XX-X" value={formData.idNumber} onChange={e => setFormData({...formData, idNumber: e.target.value})} maxLength="13" required />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">รายละเอียด</label>
                    <textarea className="w-full p-2 border-2 border-gray-300 rounded focus:border-purple-500 outline-none h-24" value={formData.details} onChange={e => setFormData({...formData, details: e.target.value})}></textarea>
                  </div>
                  <button type="submit" disabled={loading} className="w-full bg-indigo-800 text-white font-bold py-3 rounded hover:bg-indigo-900 transition">{loading ? '...' : '💾 บันทึกข้อมูล'}</button>
                </form>
              </div>
            </div>
          </div>

          {/* --- RIGHT: TABLE --- */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-md overflow-hidden border-t-4 border-indigo-900">
              
              {/* HEADER FILTER BAR (สำหรับตาราง) */}
              <div className="px-6 py-5 border-b border-gray-200 bg-indigo-50 flex flex-col md:flex-row justify-between items-center gap-4">
                  <h2 className="text-xl font-bold text-indigo-900 whitespace-nowrap">รายการเอกสาร ({filteredDocs.length})</h2>
                  <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
                      <select className="p-2 rounded-lg border border-indigo-200 focus:border-indigo-500 focus:ring-2 outline-none text-sm text-indigo-800" value={tableMonth} onChange={(e) => setTableMonth(e.target.value)}>
                        <option value="">ทุกเดือน</option>
                        {months.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                      </select>
                      <select className="p-2 rounded-lg border border-indigo-200 focus:border-indigo-500 focus:ring-2 outline-none text-sm text-indigo-800" value={tableYear} onChange={(e) => setTableYear(e.target.value)}>
                        <option value="">ทุกปี</option>
                        {years.map(y => <option key={y} value={y}>{y}</option>)}
                      </select>
                      <div className="relative w-full sm:w-48">
                          <input type="text" className="w-full pl-9 pr-4 py-2 rounded-lg border border-indigo-200 focus:border-indigo-500 focus:ring-2 outline-none text-sm" placeholder="ค้นหาชื่อ/เลข..." value={tableSearchTerm} onChange={(e) => setTableSearchTerm(e.target.value)} />
                          <svg className="w-4 h-4 text-indigo-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                      </div>
                  </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-indigo-900 text-white">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-bold uppercase">ข้อมูลผู้ประกอบการ</th>
                      <th className="px-6 py-4 text-left text-sm font-bold uppercase">สถานะ</th>
                      <th className="px-6 py-4 text-right text-sm font-bold uppercase">จัดการ</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-100">
                    {filteredDocs.map((doc) => (
                      <tr key={doc._id} className="hover:bg-purple-50 transition">
                        <td className="px-6 py-4">
                          <div className="text-lg font-bold text-indigo-900">{doc.businessName}</div>
                          <div className="text-sm font-mono text-gray-600 bg-gray-100 inline-block px-2 py-0.5 rounded mt-1">
                            {doc.nationalId ? `ID: ${doc.nationalId}` : `Company ID: ${doc.companyRegistrationNumber}`}
                          </div>
                          <div className="text-sm text-gray-500 mt-1">{doc.details}</div>
                          <div className="text-xs text-gray-400 mt-1">อัปเดต: {new Date(doc.updatedAt).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' })}</div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full border ${getStatusColorStyle(doc.status)}`}>{doc.status}</span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex flex-col gap-2 justify-end items-end">
                              <select className="border-2 border-purple-200 rounded p-1 text-sm font-bold text-purple-900 cursor-pointer w-full md:w-auto" value={doc.status} onChange={(e) => handleStatusChange(doc, e.target.value)}>
                                <option value="อยู่ระหว่างตรวจสอบเอกสาร">🟣 อยู่ระหว่างตรวจสอบเอกสาร</option>
                                <option value="ขอเอกสารเพิ่มเติม">🟡 ขอเอกสารเพิ่มเติม</option>
                                <option value="รอตรวจสถานที่จอดรถ">🔵 รอตรวจสถานที่จอดรถ</option>
                                <option value="รอประชุมคณะกรรมการฯ">🔵 รอประชุมคณะกรรมการฯ</option>
                                <option value="พิจารณาอนุมัติแล้ว">🟢 พิจารณาอนุมัติแล้ว</option>
                                <option value="ต่อประกอบการก่อนวันสิ้นอายุ 60 วัน">🔴 ต่อประกอบการก่อนวันสิ้นอายุ 60 วัน</option>
                              </select>
                              {(doc.status === 'พิจารณาอนุมัติแล้ว' || doc.status === 'ต่อประกอบการก่อนวันสิ้นอายุ 60 วัน') && (
                                  <button onClick={() => handleDelete(doc._id)} className="flex items-center justify-center space-x-1 text-red-600 hover:text-red-800 text-xs font-bold bg-red-50 border border-red-200 px-3 py-1.5 rounded transition">
                                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                                      <span>ลบ</span>
                                  </button>
                              )}
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredDocs.length === 0 && (
                        <tr><td colSpan="3" className="text-center py-8 text-gray-400">ไม่พบข้อมูลที่ค้นหา</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default AdminPanel;