import React, { useEffect, useState } from "react";
import axios from "axios";

function RentalContracts() {
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // قوائم البيانات
  const [apartmentsList, setApartmentsList] = useState([]);
  const [tenantsList, setTenantsList] = useState([]);

  // حقول النموذج
  const [apartmentId, setApartmentId] = useState("");
  const [tenantId, setTenantId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [formError, setFormError] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  const token = localStorage.getItem("access_token");

  // تحميل قائمة العقود
  const fetchContracts = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/users/rentalcontracts/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setContracts(res.data);
      setError(null);
    } catch (err) {
      setError("فشل في جلب البيانات، يرجى المحاولة لاحقًا");
    }
    setLoading(false);
  };

  // تحميل قائمة الشقق
  const fetchApartments = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/users/apartments/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setApartmentsList(res.data);
    } catch (err) {
      console.error("Failed to fetch apartments", err);
    }
  };

  // تحميل قائمة المستأجرين
  const fetchTenants = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/users/tenants/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTenantsList(res.data);
    } catch (err) {
      console.error("Failed to fetch tenants", err);
    }
  };

  useEffect(() => {
    fetchContracts();
    fetchApartments();
    fetchTenants();
  }, []);

  // إرسال النموذج لإضافة عقد جديد
  const handleAddContract = async (e) => {
    e.preventDefault();
    setFormError(null);
    setFormLoading(true);

    if (!apartmentId || !tenantId || !startDate || !endDate) {
      setFormError("يرجى تعبئة جميع الحقول");
      setFormLoading(false);
      return;
    }

    try {
      await axios.post(
        "http://127.0.0.1:8000/api/users/rentalcontracts/",
        {
          apartment: parseInt(apartmentId, 10),
          tenant: parseInt(tenantId, 10),
          start_date: startDate,
          end_date: endDate,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      await fetchContracts();

      // تنظيف الحقول
      setApartmentId("");
      setTenantId("");
      setStartDate("");
      setEndDate("");
    } catch (err) {
      if (err.response && err.response.data) {
        setFormError(JSON.stringify(err.response.data));
      } else {
        setFormError("فشل في إضافة العقد، حاول مرة أخرى");
      }
      console.error(err);
    } finally {
      setFormLoading(false);
    }
  };

  if (loading) return <div>...جارٍ تحميل عقود الإيجار</div>;

  return (
    <div style={{ padding: "20px" }}>
      <h2>قائمة عقود الإيجار</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}

      {!error && contracts.length === 0 && <p>لا توجد عقود حالياً</p>}
      <ul>
        {contracts.map((contract) => (
          <li key={contract.id}>
            عقد رقم: {contract.id} - مستأجر: {contract.tenant_name || contract.tenant} - شقة: {contract.apartment_title || contract.apartment} - من: {contract.start_date} إلى: {contract.end_date}
          </li>
        ))}
      </ul>

      <h3>إضافة عقد إيجار جديد</h3>
      <form onSubmit={handleAddContract} style={{ marginTop: "1rem", maxWidth: "400px" }}>
        <label>
          اختر الشقة: <br />
          <select value={apartmentId} onChange={(e) => setApartmentId(e.target.value)} required>
            <option value="">-- اختر الشقة --</option>
            {apartmentsList.map((apt) => (
              <option key={apt.id} value={apt.id}>
                {apt.title}
              </option>
            ))}
          </select>
        </label>
        <br /><br />
        <label>
          اختر المستأجر: <br />
          <select value={tenantId} onChange={(e) => setTenantId(e.target.value)} required>
            <option value="">-- اختر المستأجر --</option>
            {tenantsList.map((tenant) => (
              <option key={tenant.id} value={tenant.id}>
                {tenant.name || tenant.username || tenant.email}
              </option>
            ))}
          </select>
        </label>
        <br /><br />
        <label>
          تاريخ البداية: <br />
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
        </label>
        <br /><br />
        <label>
          تاريخ النهاية: <br />
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
        </label>
        <br /><br />
        <button type="submit" disabled={formLoading}>
          {formLoading ? "جار الإضافة..." : "أضف العقد"}
        </button>
        {formError && <p style={{ color: "red" }}>{formError}</p>}
      </form>
    </div>
  );
}

export default RentalContracts;
