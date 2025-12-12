import React, { useState, useEffect } from 'react';
import { Users, Briefcase, Package, Plus, Menu, X, CheckCircle, AlertCircle, UserCheck, LogOut, Lock } from 'lucide-react';

const API_URL = 'http://localhost:3001';

// ============ COMPONENTS ============

const Card = ({ children, className = "" }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-slate-200 p-6 ${className}`}>
    {children}
  </div>
);

const Badge = ({ status }) => {
  const styles = {
    'New': 'bg-blue-100 text-blue-700', 'Contacted': 'bg-cyan-100 text-cyan-700',
    'Follow-up': 'bg-amber-100 text-amber-700', 'Prospek': 'bg-purple-100 text-purple-700',
    'Closing': 'bg-orange-100 text-orange-700', 'Converted': 'bg-green-100 text-green-700',
    'Waiting Approval': 'bg-yellow-100 text-yellow-700', 'Approved': 'bg-green-100 text-green-700',
    'Rejected': 'bg-red-100 text-red-700', 'Active': 'bg-teal-100 text-teal-700',
  };
  return <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[status] || 'bg-gray-100 text-gray-600'}`}>{status}</span>;
};

// ============ LOGIN PAGE ============

const LoginPage = ({ onLogin }) => {
  const [username, setUsername] = useState('sales1');
  const [password, setPassword] = useState('pass123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const json = await res.json();
      if (json.success) { onLogin(json.user); }
      else { setError(json.message || 'Login gagal'); }
    } catch (err) {
      setError('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-xl shadow-2xl p-8">
          <div className="text-center mb-8">
            <div className="inline-block p-3 bg-blue-100 rounded-lg mb-4"><Lock size={32} className="text-blue-600" /></div>
            <h1 className="text-3xl font-bold text-gray-800">PT. Smart CRM</h1>
            <p className="text-gray-500 mt-2">Customer Relationship Management</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
              <input type="text" value={username} onChange={e => setUsername(e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Masukkan username" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Masukkan password" />
            </div>
            {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}
            <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-2 rounded-lg transition-colors">
              {loading ? 'Loading...' : 'Login'}
            </button>
          </form>
          <div className="mt-6 p-4 bg-blue-50 rounded-lg text-sm text-blue-900">
            <p className="font-medium mb-2">Demo Credentials:</p>
            <p><strong>Sales:</strong> sales1 / pass123</p>
            <p><strong>Manager:</strong> manager1 / pass123</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============ LEADS MANAGEMENT (TAHAP 2) ============

const LeadsView = ({ user }) => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', phone: '', address: '', email: '', notes: '' });

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      const res = await fetch(`${API_URL}/api/leads`);
      const json = await res.json();
      if (json.success) setLeads(json.data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleAddLead = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/api/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const json = await res.json();
      if (json.success) {
        setLeads([json.data, ...leads]);
        setFormData({ name: '', phone: '', address: '', email: '', notes: '' });
        setShowForm(false);
        alert('Lead berhasil ditambahkan!');
      }
    } catch (err) { alert('Error: ' + err.message); }
  };

  const statusFlow = ['New', 'Contacted', 'Follow-up', 'Prospek', 'Closing'];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">📋 Data Lead Baru (Tahap 2)</h2>
          <p className="text-gray-500 text-sm">Daftar lead baru yang siap diproses menjadi project</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          {showForm ? <X size={18} /> : <Plus size={18} />}
          {showForm ? 'Batal' : 'Tambah Lead'}
        </button>
      </div>

      {showForm && (
        <Card className="bg-blue-50 border-blue-200">
          <h3 className="font-bold text-blue-900 mb-4">Input Lead Baru</h3>
          <form onSubmit={handleAddLead} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input required placeholder="Nama Lengkap" className="p-2 rounded border" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              <input required placeholder="No. Telepon" className="p-2 rounded border" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
              <input placeholder="Email" className="p-2 rounded border" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
              <input placeholder="Alamat" className="p-2 rounded border" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
            </div>
            <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">Simpan</button>
          </form>
        </Card>
      )}

      {loading ? (
        <div className="text-center text-gray-500 py-8">Loading...</div>
      ) : (
        <div className="space-y-4">
          {leads.length === 0 ? (
            <Card className="text-center text-gray-400 py-8">Belum ada lead baru</Card>
          ) : (
            leads.map(lead => (
              <Card key={lead.id} className="border-l-4 border-l-blue-500 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="font-bold text-lg text-gray-800">{lead.name}</h3>
                    <div className="space-y-1 mt-2">
                      <p className="text-sm text-gray-600">📱 <strong>{lead.phone}</strong></p>
                      {lead.email && <p className="text-sm text-gray-600">📧 {lead.email}</p>}
                      {lead.address && <p className="text-sm text-gray-600">📍 {lead.address}</p>}
                    </div>
                    <div className="mt-3 p-2 bg-blue-100 rounded text-sm text-blue-700">
                      Status: <strong>NEW</strong> - Siap untuk dibuat project
                    </div>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
};

// ============ PROJECTS (TAHAP 3 & 4) ============

const ProjectsView = ({ user }) => {
  const [leads, setLeads] = useState([]);
  const [projects, setProjects] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    lead_id: '', product_id: '', bandwidth: '', service_type: 'Fiber', survey_notes: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    // Refresh data whenever form opens or closes
    if (showCreateForm) {
      fetchData();
    }
  }, [showCreateForm]);

  const fetchData = async () => {
    try {
      const [leadsRes, projectsRes, productsRes] = await Promise.all([
        fetch(`${API_URL}/api/leads`), fetch(`${API_URL}/api/projects`), fetch(`${API_URL}/api/products`)
      ]);
      const leadsJson = await leadsRes.json();
      const projectsJson = await projectsRes.json();
      const productsJson = await productsRes.json();
      console.log('Leads fetched:', leadsJson.data);
      setLeads(leadsJson.data || []); 
      setProjects(projectsJson.data || []); 
      setProducts(productsJson.data || []);
    } catch (err) { 
      console.error('Error fetching data:', err); 
    }
    finally { 
      setLoading(false); 
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/api/projects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, lead_id: parseInt(formData.lead_id), product_id: parseInt(formData.product_id), sales_name: user.name })
      });
      const json = await res.json();
      if (json.success) {
        setProjects([...projects, json.data]);
        setFormData({ lead_id: '', product_id: '', bandwidth: '', service_type: 'Fiber', survey_notes: '' });
        setShowCreateForm(false);
        alert('Project berhasil dibuat!');
        await fetchData();
      }
    } catch (err) { alert('Error: ' + err.message); }
  };

  const handleApprove = async (projectId) => {
    try {
      const res = await fetch(`${API_URL}/api/projects/${projectId}/approve`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ manager_name: user.name })
      });
      const json = await res.json();
      if (json.success) {
        setProjects(projects.map(p => p.id === projectId ? json.data.project : p));
        alert('Project berhasil di-approve!');
        await fetchData();
      }
    } catch (err) { alert('Error: ' + err.message); }
  };

  const handleReject = async (projectId) => {
    const reason = prompt('Masukkan alasan penolakan:');
    if (!reason) return;
    try {
      const res = await fetch(`${API_URL}/api/projects/${projectId}/reject`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rejection_reason: reason, manager_name: user.name })
      });
      const json = await res.json();
      if (json.success) {
        setProjects(projects.map(p => p.id === projectId ? json.data : p));
        alert('Project berhasil di-reject.');
        await fetchData();
      }
    } catch (err) { alert('Error: ' + err.message); }
  };

  // Filter leads dengan status New yang bisa dibuat project
  const availableLeads = leads.filter(l => l.status === 'New');

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            {user.role === 'sales' ? '📊 Create Project (Tahap 3)' : '✅ Approval Project (Tahap 4)'}
          </h2>
          <p className="text-gray-500 text-sm">
            {user.role === 'sales' ? 'Buat project untuk lead yang siap closing' : 'Review dan approve/reject project dari sales'}
          </p>
        </div>
        {user.role === 'sales' && (
          <button onClick={() => setShowCreateForm(!showCreateForm)} className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
            {showCreateForm ? <X size={18} /> : <Plus size={18} />}
            {showCreateForm ? 'Batal' : 'Create Project'}
          </button>
        )}
      </div>

      {user.role === 'sales' && showCreateForm && (
        <Card className="bg-green-50 border-green-200">
          <h3 className="font-bold text-green-900 mb-4">Buat Project Baru</h3>
          
          {availableLeads.length === 0 && (
            <div className="p-3 bg-yellow-100 border border-yellow-300 rounded mb-4 text-sm text-yellow-800">
              ⚠️ Tidak ada lead baru yang tersedia. Silakan buat lead terlebih dahulu di menu "Leads (Tahap 2)".
            </div>
          )}
          
          <form onSubmit={handleCreateProject} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Pilih Lead (Status: New) - {availableLeads.length} tersedia</label>
                <select required value={formData.lead_id} onChange={e => setFormData({...formData, lead_id: e.target.value})} className="w-full p-2 rounded border">
                  <option value="">-- Pilih Lead --</option>
                  {availableLeads.map(lead => (
                    <option key={lead.id} value={lead.id}>{lead.name} ({lead.phone})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Pilih Produk</label>
                <select required value={formData.product_id} onChange={e => setFormData({...formData, product_id: e.target.value})} className="w-full p-2 rounded border">
                  <option value="">-- Pilih Produk --</option>
                  {products.map(prod => (
                    <option key={prod.id} value={prod.id}>{prod.name} - Rp {prod.price.toLocaleString()}</option>
                  ))}
                </select>
              </div>
              <input placeholder="Bandwidth (cth: Unlimited, 1TB/bulan)" className="p-2 rounded border" value={formData.bandwidth} onChange={e => setFormData({...formData, bandwidth: e.target.value})} />
              <select value={formData.service_type} onChange={e => setFormData({...formData, service_type: e.target.value})} className="p-2 rounded border">
                <option value="Fiber">Fiber</option>
                <option value="Wireless">Wireless</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>
            <textarea placeholder="Hasil Survey Lapangan (opsional)" className="w-full p-2 rounded border" rows="3" value={formData.survey_notes} onChange={e => setFormData({...formData, survey_notes: e.target.value})} />
            <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700">Create Project</button>
          </form>
        </Card>
      )}

      {loading ? (
        <div className="text-center text-gray-500 py-8">Loading...</div>
      ) : (
        <div className="space-y-4">
          {projects.length === 0 ? (
            <Card className="text-center text-gray-400 py-8">Belum ada project</Card>
          ) : (
            projects.map(project => (
              <Card key={project.id} className={`border-l-4 ${project.status === 'Waiting Approval' ? 'border-l-yellow-500' : project.status === 'Approved' ? 'border-l-green-500' : 'border-l-red-500'}`}>
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="font-bold text-lg">Lead: {project.lead_name}</h3>
                    <p className="text-sm text-gray-600">📱 {project.lead_phone}</p>
                    <p className="text-sm text-gray-600">📦 Produk: <strong>{project.product_name}</strong></p>
                  </div>
                  <Badge status={project.status} />
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 p-3 bg-gray-50 rounded text-sm">
                  <div><p className="text-gray-600">Bandwidth</p><p className="font-medium">{project.bandwidth}</p></div>
                  <div><p className="text-gray-600">Est. Biaya</p><p className="font-medium">Rp {project.estimated_cost?.toLocaleString()}</p></div>
                  <div><p className="text-gray-600">Tipe Layanan</p><p className="font-medium">{project.service_type}</p></div>
                  <div><p className="text-gray-600">Sales</p><p className="font-medium">{project.sales_name}</p></div>
                </div>
                {project.survey_notes && (
                  <div className="p-3 bg-blue-50 rounded text-sm mb-4">
                    <p className="font-medium text-blue-900">Survey Notes:</p>
                    <p className="text-blue-800">{project.survey_notes}</p>
                  </div>
                )}
                {user.role === 'manager' && project.status === 'Waiting Approval' && (
                  <div className="flex gap-2">
                    <button onClick={() => handleApprove(project.id)} className="flex-1 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 flex items-center justify-center gap-2">
                      <CheckCircle size={18} /> Approve
                    </button>
                    <button onClick={() => handleReject(project.id)} className="flex-1 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 flex items-center justify-center gap-2">
                      <AlertCircle size={18} /> Reject
                    </button>
                  </div>
                )}
                {project.status === 'Approved' && (
                  <div className="p-3 bg-green-50 border border-green-200 rounded text-sm text-green-700">
                    ✅ Approved oleh {project.manager_name}. Lead sudah menjadi customer aktif!
                  </div>
                )}
                {project.status === 'Rejected' && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700">
                    ❌ Ditolak: {project.rejection_reason}
                  </div>
                )}
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
};

// ============ CUSTOMERS VIEW (TAHAP 5) ============

const CustomersView = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      const res = await fetch(`${API_URL}/api/customers`);
      const json = await res.json();
      if (json.success) setCustomers(json.data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">👥 Customer Aktif (Tahap 5)</h2>
        <p className="text-gray-500 text-sm">Daftar pelanggan yang sudah berlangganan dan layanan mereka</p>
      </div>
      {loading ? (
        <div className="text-center text-gray-500 py-8">Loading...</div>
      ) : customers.length === 0 ? (
        <Card className="text-center text-gray-400 py-8">Belum ada customer aktif</Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {customers.map(customer => (
            <Card key={customer.id} className="border-t-4 border-t-teal-500">
              <div className="flex items-start justify-between mb-4">
                <div className="p-2 bg-teal-50 rounded-lg"><UserCheck size={24} className="text-teal-600" /></div>
                <Badge status="Active" />
              </div>
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-gray-600">ID Customer</p>
                  <p className="font-bold text-sm">{customer.customer_id}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600">Nama</p>
                  <p className="font-bold">{customer.name}</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-gray-600">Kontak</p>
                    <p className="text-sm font-medium">{customer.phone}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600">Terdaftar</p>
                    <p className="text-sm font-medium">{customer.subscription_date}</p>
                  </div>
                </div>
                <div className="p-3 bg-teal-50 rounded-lg border border-teal-200">
                  <p className="text-xs font-medium text-gray-600 mb-1">📦 Layanan Berlangganan:</p>
                  <p className="font-bold text-teal-700">{customer.product_name}</p>
                  <p className="text-sm text-teal-600 mt-1">💰 Rp {customer.monthly_price?.toLocaleString()} / bulan</p>
                </div>
                <div className="pt-3 border-t text-xs text-gray-500">
                  <p>Manager: {customer.manager_approved}</p>
                  <p>Project: #{customer.project_id}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

// ============ PRODUCTS VIEW ============

const ProductsView = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API_URL}/api/products`);
      const json = await res.json();
      if (json.success) setProducts(json.data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">📦 Master Produk</h2>
        <p className="text-gray-500 text-sm">Daftar layanan internet yang tersedia</p>
      </div>
      {loading ? (
        <div className="text-center text-gray-500 py-8">Loading...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map(prod => (
            <Card key={prod.id} className="border-l-4 border-l-green-500 hover:shadow-lg transition-shadow">
              <div className="flex justify-between items-start mb-3">
                <div className="p-2 bg-green-50 rounded-lg"><Package size={20} className="text-green-600" /></div>
                <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">{prod.category}</span>
              </div>
              <h3 className="font-bold text-lg text-gray-800">{prod.name}</h3>
              <p className="text-sm text-gray-600 mt-1">⚡ {prod.speed}</p>
              <p className="text-sm text-gray-600">💾 {prod.bandwidth}</p>
              <p className="text-sm text-gray-600">📡 {prod.service_type}</p>
              <div className="mt-4 pt-4 border-t">
                <p className="text-2xl font-bold text-green-600">Rp {prod.price.toLocaleString()}</p>
                <p className="text-xs text-gray-500">per bulan</p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

// ============ MAIN APP ============

export default function App() {
  const [user, setUser] = useState(null);
  const [activeView, setActiveView] = useState('leads');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  if (!user) return <LoginPage onLogin={setUser} />;

  const MENU_ITEMS = user.role === 'sales' 
    ? [
        { id: 'leads', label: 'Leads (Tahap 2)', icon: Users },
        { id: 'projects', label: 'Projects (Tahap 3)', icon: Briefcase },
        { id: 'customers', label: 'Customers (Tahap 5)', icon: UserCheck },
        { id: 'products', label: 'Produk', icon: Package },
      ]
    : [
        { id: 'projects', label: 'Approval (Tahap 4)', icon: Briefcase },
        { id: 'customers', label: 'Customers (Tahap 5)', icon: UserCheck },
        { id: 'products', label: 'Produk', icon: Package },
      ];

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-gray-900 overflow-hidden">
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white transform transition-transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:relative lg:translate-x-0`}>
        <div className="p-6">
          <h1 className="text-xl font-bold text-transparent bg-gradient-to-r from-blue-400 to-teal-400 bg-clip-text">PT. Smart CRM</h1>
          <p className="text-xs text-slate-400 mt-1">v3.0 - Complete Workflow</p>
        </div>
        <nav className="mt-4 px-4 space-y-2">
          {MENU_ITEMS.map(item => (
            <button key={item.id} onClick={() => setActiveView(item.id)} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeView === item.id ? 'bg-blue-600' : 'text-slate-400 hover:bg-slate-800'}`}>
              <item.icon size={20} /> {item.label}
            </button>
          ))}
        </nav>
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-800 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold bg-blue-500 text-white">{user.username[0].toUpperCase()}</div>
            <div className="text-sm">
              <p className="font-medium">{user.name}</p>
              <p className="text-xs text-slate-400 capitalize">{user.role}</p>
            </div>
          </div>
          <button onClick={() => setUser(null)} className="w-full flex items-center gap-2 text-slate-400 hover:text-white px-3 py-2 rounded transition-colors text-sm">
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-6">
          <button className="lg:hidden text-gray-600" onClick={() => setIsSidebarOpen(!isSidebarOpen)}><Menu /></button>
          <div className="text-sm text-gray-600">Logged in as <strong>{user.name}</strong> ({user.role})</div>
        </header>

        <main className="flex-1 overflow-auto p-6 md:p-8">
          {activeView === 'leads' && <LeadsView user={user} />}
          {activeView === 'projects' && <ProjectsView user={user} />}
          {activeView === 'customers' && <CustomersView />}
          {activeView === 'products' && <ProductsView />}
        </main>
      </div>
    </div>
  );
}