import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';
// ลิงก์ปลายทางที่จะพาไป
const GOOGLE_FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSd8gufnlgiRiE_zBPVIQA1DP9aYgJ6qmQVTogLwBrh5codm_Q/viewform";

function UserTracking() {
  const [searchId, setSearchId] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const hasCounted = useRef(false);

  // -------------------------------------------------------------
  // [ส่วนเพิ่มใหม่] Logic สำหรับ Redirect หลังจาก 10 วินาที
  // -------------------------------------------------------------
  useEffect(() => {
    let timer;
    if (result) {
      // ถ้ามีผลลัพธ์แสดงขึ้นมา ให้เริ่มนับถอยหลัง 10 วินาที
      console.log("Starting redirect timer...");
      timer = setTimeout(() => {
        window.location.href = GOOGLE_FORM_URL;
      }, 6000); // 10000 ms = 10 วินาที
    }

    // Cleanup Function: ถ้ายูเซอร์กดค้นหาใหม่ หรือปิดหน้าเว็บ ให้ยกเลิกการนับถอยหลังเดิม
    return () => clearTimeout(timer);
  }, [result]); // ทำงานเมื่อ result เปลี่ยนแปลง

  // -------------------------------------------------------------

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchId) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      await new Promise(r => setTimeout(r, 500));
      const res = await axios.get(`${API_URL}/search/${searchId}`);
      setResult(res.data);
    } catch (err) {
      setError('ไม่พบข้อมูลในระบบ หรือรูปแบบเลขไม่ถูกต้อง');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (hasCounted.current) return;
    hasCounted.current = true;
    const countVisit = async () => {
        try { await axios.post(`${API_URL}/visit`); } 
        catch (error) { console.error("Error counting visit"); }
    };
    countVisit();
  }, []);

  const getStatusBadge = (status) => {
    const styles = {
      'อยู่ระหว่างตรวจสอบเอกสาร': 'bg-red-100 text-red-700 border-red-200',
      'ขอเอกสารเพิ่มเติม': 'bg-amber-100 text-amber-700 border-amber-200',
      'รอตรวจสถานที่จอดรถ': 'bg-blue-100 text-blue-700 border-blue-200', 
      'รอประชุมคณะกรรมการฯ': 'bg-red-100 text-red-700 border-red-200',
      'พิจารณาอนุมัติแล้ว': 'bg-green-100 text-green-700 border-green-200',
      'ต่อประกอบการก่อนวันสิ้นอายุ 60 วัน': 'bg-red-100 text-red-700 border-red-200',
    };
    const currentStyle = styles[status] || 'bg-purple-100 text-purple-700 border-purple-200';

    return (
      <div className={`inline-flex items-center px-6 py-3 md:px-8 md:py-4 rounded-xl border shadow-sm ${currentStyle}`}>
        <span className="w-3 h-3 rounded-full bg-current mr-3 opacity-90"></span>
        <span className="text-base md:text-lg font-bold whitespace-nowrap">{status}</span>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 font-sans">
      
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-indigo-100 via-gray-50 to-white -z-10"></div>

      <div className="w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100">
        
        <div className="bg-indigo-900 p-8 md:p-10 text-center relative overflow-hidden">
           <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
           <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-indigo-800 rounded-full blur-3xl opacity-50"></div>
           <div className="absolute -top-10 -left-10 w-40 h-40 bg-purple-800 rounded-full blur-3xl opacity-50"></div>
           
           <img src="dlt.png" alt="Logo" className="absolute top-4 left-4 w-10 h-10 opacity-70"></img>

          <div className="relative z-10 flex flex-col items-center">
            
            <img src="70check.png" alt="Logo" className="w-40 h-40 mb-4"></img>
            
            <h1 className="text-2xl md:text-2xl font-bold text-white tracking-wide drop-shadow-sm text-center leading-tight">
                <span className="block">ระบบติดตามสถานะการขออนุญาตประกอบการขนส่ง</span>
                <span className="block mt-2 text-xl md:text-2xl text-indigo-100">รถบรรทุกไม่ประจำทาง (ใหม่) และ (ต่ออายุ)</span>
            </h1>
          </div>
        </div>

        <div className="p-6 md:p-10">
          <form onSubmit={handleSearch} className="relative z-10">
            <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">
              เลขบัตรประชาชน หรือ เลขทะเบียนนิติบุคคล (13 หลัก)
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-grow">
                <input
                  type="text"
                  className="block w-full pl-5 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all text-xl font-mono font-medium text-gray-800 outline-none shadow-inner"
                  placeholder="X XXXX XXXXX XX X"
                  value={searchId}
                  onChange={(e) => setSearchId(e.target.value)}
                  maxLength="13"
                />
              </div>
              <button 
                type="submit"
                disabled={loading}
                className="flex-shrink-0 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 px-8 rounded-xl shadow-lg shadow-indigo-200 transition-all transform active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                   <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                ) : (
                   <>
                     <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                     <span>ตรวจสอบ</span>
                   </>
                )}
              </button>
            </div>
          </form>

          {error && (
            <div className="mt-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-lg flex items-start animate-fade-in-up">
              <svg className="h-5 w-5 mr-3 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          {result && !loading && (
            <div className="mt-10 animate-fade-in-up">
              
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                
                <div className="bg-gray-50/50 p-6 md:p-8 border-b border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                  <div>
                    <span className="inline-block py-1 px-3 rounded-full bg-gray-200 text-gray-600 text-xs font-bold uppercase tracking-wider mb-2">
                       {result.companyRegistrationNumber ? 'นิติบุคคล' : 'บุคคลธรรมดา'}
                    </span>
                    <p className="text-2xl sm:text-3xl font-mono text-gray-900 font-bold tracking-tight break-all">
                      {(result.nationalId || result.companyRegistrationNumber || '').replace(/(\d{1})(\d{4})(\d{5})(\d{2})(\d{1})/, '$1 $2 $3 $4 $5')}
                    </p>
                  </div>
                  <div className="flex-shrink-0 self-start md:self-center">
                     {getStatusBadge(result.status)}
                  </div>
                </div>

                <div className="p-6 md:p-8 space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 font-bold mb-1">ชื่อผู้ประกอบการ</p>
                      <p className="text-lg md:text-xl text-indigo-900 font-bold leading-tight">
                        {result.businessName || '-'}
                      </p>
                    </div>
                  </div>

                  <div className="h-px bg-gray-100 w-full"></div>

                  <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gray-50 flex items-center justify-center text-gray-500">
                         <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                      </div>
                      <div className="w-full">
                         <p className="text-sm text-gray-500 font-bold mb-1">รายละเอียด</p>
                         <div className="bg-gray-50 rounded-lg p-4 border border-gray-100 w-full">
                            <p className="text-red-700 leading-relaxed whitespace-pre-wrap">
                              {result.details || 'ไม่มีรายละเอียดเพิ่มเติม'}
                            </p>
                         </div>
                      </div>
                  </div>
                </div>

                <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex justify-end items-center text-sm text-gray-400">
                  <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  อัปเดตล่าสุด: {new Date(result.updatedAt).toLocaleString('th-TH', { dateStyle: 'long', timeStyle: 'short' })}
                </div>

                {/* ข้อความแจ้งเตือนว่าจะเปลี่ยนหน้า (Optional: ถ้าอยากใส่ให้ User รู้ตัว) */}
                <div className="bg-yellow-50 text-yellow-800 text-center text-xs py-2">
                   ระบบจะนำท่านไปยังแบบสอบถามในอีก 6 วินาที...
                </div>

              </div>
            </div>
          )}
        </div>
        
      </div>
    </div>
  );
}

export default UserTracking;