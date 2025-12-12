require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');
const app = express();
const port = process.env.PORT || 3001;

// Initialize Supabase
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Simple in-memory auth (hardcoded users)
const USERS = [
  { id: 1, username: 'sales1', password: 'pass123', role: 'sales', name: 'Sales Staff' },
  { id: 2, username: 'manager1', password: 'pass123', role: 'manager', name: 'Manager' }
];

// In-memory storage
const PRODUCTS = [
  { id: 1, name: 'Smart Home 20 Mbps', price: 250000, category: 'Residential', speed: '20 Mbps', bandwidth: 'Unlimited', service_type: 'Fiber' },
  { id: 2, name: 'Smart Home 50 Mbps', price: 350000, category: 'Residential', speed: '50 Mbps', bandwidth: 'Unlimited', service_type: 'Fiber' },
  { id: 3, name: 'Smart Biz 100 Mbps', price: 750000, category: 'Business', speed: '100 Mbps', bandwidth: '1 TB/bulan', service_type: 'Fiber' },
  { id: 4, name: 'Smart Biz 500 Mbps', price: 1500000, category: 'Business', speed: '500 Mbps', bandwidth: 'Unlimited', service_type: 'Dedicated Fiber' }
];

const PROJECTS = []; // In-memory projects (status: Waiting Approval, Approved, Rejected)
const CUSTOMERS = []; // In-memory customers (converted leads)

// Auth Routes
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  const user = USERS.find(u => u.username === username && u.password === password);
  
  if (!user) {
    return res.status(401).json({ success: false, message: 'Username atau password salah' });
  }
  
  res.json({ 
    success: true, 
    message: 'Login berhasil',
    user: { id: user.id, username: user.username, role: user.role, name: user.name }
  });
});

// Lead routes dengan Supabase
const leadRoutes = express.Router();

leadRoutes.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('leads')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    res.json({ success: true, message: 'Data Leads berhasil diambil', data: data || [] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Error fetching leads', error: err.message });
  }
});

leadRoutes.post('/', async (req, res) => {
  try {
    const { name, phone, email, address, status } = req.body;
    if (!name || !phone) {
      return res.status(400).json({ success: false, message: 'Nama dan Nomor Telepon wajib diisi!' });
    }
    
    const { data, error } = await supabase
      .from('leads')
      .insert([{ name, phone, email, address, status: status || 'New' }])
      .select();
    
    if (error) throw error;
    res.status(201).json({ success: true, message: 'Lead berhasil dibuat', data: data[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Error creating lead', error: err.message });
  }
});

leadRoutes.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from('leads')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error || !data) {
      return res.status(404).json({ success: false, message: 'Lead tidak ditemukan' });
    }
    res.json({ success: true, message: 'Detail Lead ditemukan', data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Error fetching lead', error: err.message });
  }
});

leadRoutes.patch('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, followup_notes } = req.body;
    
    const updates = {};
    if (status) updates.status = status;
    if (followup_notes) updates.followup_notes = followup_notes;
    
    const { data, error } = await supabase
      .from('leads')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    res.json({ success: true, message: 'Lead berhasil diupdate', data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Error updating lead', error: err.message });
  }
});

// Products Routes
const productRoutes = express.Router();

productRoutes.get('/', (req, res) => {
  res.json({ success: true, message: 'Data Produk berhasil diambil', data: PRODUCTS });
});

productRoutes.post('/', (req, res) => {
  const { name, price, category, speed } = req.body;
  if (!name || !price) {
    return res.status(400).json({ success: false, message: 'Nama dan Harga wajib diisi!' });
  }
  
  const newProduct = {
    id: Math.max(...PRODUCTS.map(p => p.id), 0) + 1,
    name,
    price: parseInt(price),
    category: category || 'Residential',
    speed: speed || 'N/A'
  };
  PRODUCTS.push(newProduct);
  res.status(201).json({ success: true, message: 'Produk berhasil ditambahkan', data: newProduct });
});

productRoutes.get('/:id', (req, res) => {
  const product = PRODUCTS.find(p => p.id === parseInt(req.params.id));
  if (!product) {
    return res.status(404).json({ success: false, message: 'Produk tidak ditemukan' });
  }
  res.json({ success: true, data: product });
});

// ============ PROJECTS ROUTES (Create & Manage) ============

const projectRoutes = express.Router();

projectRoutes.get('/', (req, res) => {
  res.json({ success: true, message: 'Data Projects berhasil diambil', data: PROJECTS });
});

projectRoutes.post('/', async (req, res) => {
  try {
    const { lead_id, product_id, bandwidth, estimated_cost, service_type, survey_notes, sales_name } = req.body;
    
    if (!lead_id || !product_id) {
      return res.status(400).json({ success: false, message: 'Lead ID dan Product ID wajib diisi!' });
    }
    
    // Get lead detail from Supabase
    const { data: leadData, error: leadError } = await supabase
      .from('leads')
      .select('*')
      .eq('id', lead_id)
      .single();
    
    if (leadError || !leadData) {
      return res.status(404).json({ success: false, message: 'Lead tidak ditemukan' });
    }
    
    // Get product detail
    const product = PRODUCTS.find(p => p.id === product_id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Produk tidak ditemukan' });
    }
    
    // Create project
    const newProject = {
      id: Math.max(...PROJECTS.map(p => p.id || 0), 0) + 1,
      lead_id,
      lead_name: leadData.name,
      lead_phone: leadData.phone,
      product_id,
      product_name: product.name,
      bandwidth: bandwidth || product.bandwidth,
      estimated_cost: estimated_cost || product.price,
      service_type: service_type || product.service_type,
      survey_notes: survey_notes || '',
      sales_name: sales_name || 'Sales Staff',
      status: 'Waiting Approval',
      created_at: new Date().toISOString(),
      approval_date: null,
      rejection_reason: null
    };
    
    PROJECTS.push(newProject);
    
    // Update lead status
    await supabase
      .from('leads')
      .update({ status: 'Closing' })
      .eq('id', lead_id);
    
    res.status(201).json({ success: true, message: 'Project berhasil dibuat dan menunggu approval', data: newProject });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Error creating project', error: err.message });
  }
});

projectRoutes.patch('/:id/approve', async (req, res) => {
  try {
    const { id } = req.params;
    const { manager_name } = req.body;
    
    const project = PROJECTS.find(p => p.id === parseInt(id));
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project tidak ditemukan' });
    }
    
    if (project.status !== 'Waiting Approval') {
      return res.status(400).json({ success: false, message: 'Project hanya bisa di-approve jika status "Waiting Approval"' });
    }
    
    project.status = 'Approved';
    project.approval_date = new Date().toISOString();
    project.manager_name = manager_name || 'Manager';
    
    // Create customer record in database
    try {
      const { data: customerData, error: customerError } = await supabase
        .from('customers')
        .insert([{
          lead_id: project.lead_id,
          active_since: new Date().toISOString().split('T')[0]
        }])
        .select();
      
      if (customerError) {
        console.error('Error creating customer in database:', customerError);
      } else {
        console.log('Customer created in database:', customerData);
      }
    } catch (err) {
      console.error('Exception creating customer:', err);
    }
    
    // Delete lead from database after converting to customer
    try {
      const { error: deleteError } = await supabase
        .from('leads')
        .delete()
        .eq('id', project.lead_id);
      
      if (deleteError) {
        console.error('Error deleting lead:', deleteError);
      } else {
        console.log('Lead deleted after customer creation');
      }
    } catch (err) {
      console.error('Exception deleting lead:', err);
    }
    
    // Also keep in-memory customer for API response
    const newCustomer = {
      id: Math.max(...CUSTOMERS.map(c => c.id || 0), 0) + 1,
      customer_id: `CUST-${Date.now()}`,
      name: project.lead_name,
      phone: project.lead_phone,
      email: project.lead_email,
      product_name: project.product_name,
      product_id: project.product_id,
      monthly_price: project.estimated_cost,
      subscription_date: new Date().toISOString().split('T')[0],
      status: 'Active',
      project_id: project.id,
      manager_approved: manager_name || 'Manager'
    };
    
    CUSTOMERS.push(newCustomer);
    
    res.json({ success: true, message: 'Project berhasil di-approve dan customer telah dibuat', data: { project, customer: newCustomer } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Error approving project', error: err.message });
  }
});

projectRoutes.patch('/:id/reject', async (req, res) => {
  try {
    const { id } = req.params;
    const { rejection_reason, manager_name } = req.body;
    
    const project = PROJECTS.find(p => p.id === parseInt(id));
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project tidak ditemukan' });
    }
    
    if (project.status !== 'Waiting Approval') {
      return res.status(400).json({ success: false, message: 'Project hanya bisa di-reject jika status "Waiting Approval"' });
    }
    
    project.status = 'Rejected';
    project.rejection_reason = rejection_reason || 'Tidak ada alasan diberikan';
    project.manager_name = manager_name || 'Manager';
    
    // Lead status tetap, tidak berubah
    
    res.json({ success: true, message: 'Project berhasil di-reject', data: project });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Error rejecting project', error: err.message });
  }
});

// ============ CUSTOMERS ROUTES (View Active Customers) ============

const customerRoutes = express.Router();

customerRoutes.get('/', async (req, res) => {
  try {
    // Fetch customers from database with leads data
    const { data: customers, error } = await supabase
      .from('customers')
      .select(`
        id,
        lead_id,
        active_since,
        created_at,
        updated_at,
        leads:lead_id (
          id,
          name,
          phone,
          email,
          address,
          status
        )
      `)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    
    // Format response with lead data
    const formattedCustomers = customers.map(cust => {
      const lead = Array.isArray(cust.leads) ? cust.leads[0] : cust.leads;
      return {
        id: cust.id,
        customer_id: `CUST-${cust.id}`,
        lead_id: cust.lead_id,
        name: lead?.name || 'N/A',
        phone: lead?.phone || 'N/A',
        email: lead?.email || 'N/A',
        address: lead?.address || 'N/A',
        subscription_date: cust.active_since,
        status: 'Active',
        created_at: cust.created_at,
        updated_at: cust.updated_at
      };
    });
    
    res.json({ success: true, message: 'Data Customer Aktif berhasil diambil', data: formattedCustomers });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Error fetching customers', error: err.message });
  }
});

customerRoutes.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { data: customer, error } = await supabase
      .from('customers')
      .select(`
        id,
        lead_id,
        active_since,
        created_at,
        updated_at,
        leads:lead_id (
          id,
          name,
          phone,
          email,
          address,
          status
        )
      `)
      .eq('id', id)
      .single();
    
    if (error || !customer) {
      return res.status(404).json({ success: false, message: 'Customer tidak ditemukan' });
    }
    
    const lead = Array.isArray(customer.leads) ? customer.leads[0] : customer.leads;
    const formattedCustomer = {
      id: customer.id,
      customer_id: `CUST-${customer.id}`,
      lead_id: customer.lead_id,
      name: lead?.name || 'N/A',
      phone: lead?.phone || 'N/A',
      email: lead?.email || 'N/A',
      address: lead?.address || 'N/A',
      subscription_date: customer.active_since,
      status: 'Active',
      created_at: customer.created_at,
      updated_at: customer.updated_at
    };
    
    res.json({ success: true, data: formattedCustomer });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Error fetching customer', error: err.message });
  }
});

// Routes Setup
app.get('/', (req, res) => {
  res.json({ 
    message: "Welcome to PT Smart CRM API",
    endpoints: {
      auth: { login: 'POST /api/auth/login (username, password)' },
      leads: { list: 'GET /api/leads', create: 'POST /api/leads', detail: 'GET /api/leads/:id' },
      products: { list: 'GET /api/products', create: 'POST /api/products', detail: 'GET /api/products/:id' }
    }
  });
});

app.use('/api/leads', leadRoutes);
app.use('/api/products', productRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/customers', customerRoutes);

// Error Handling Global
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Something broke!'
  });
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});