import { useState, useEffect } from 'react';

interface Project {
  id: string;
  name: string;
  budgetPaisa: number;
  tenantId: string;
}

interface VendorLedger {
  id: string;
  vendorName: string;
  lastOrder: string;
  payablePaisa: number;
  tenantId: string;
}

interface InventoryItem {
  id: string;
  name: string;
  quantity: string;
  tenantId: string;
}

const INITIAL_PROJECTS: Project[] = [
  { id: 'p1', name: 'Gulberg Heights Villa', budgetPaisa: 1500000000, tenantId: 'tenant_01' },
  { id: 'p2', name: 'DHA Commercial Plaza', budgetPaisa: 4500000000, tenantId: 'tenant_01' },
  { id: 'p3', name: 'Bahria Town Sub-site', budgetPaisa: 800000000, tenantId: 'tenant_02' },
];

const INITIAL_LEDGERS: VendorLedger[] = [
  { id: 'l1', vendorName: 'Bismillah Steel Mill', lastOrder: '25 Tons Rebar', payablePaisa: 45000000, tenantId: 'tenant_01' },
  { id: 'l2', vendorName: 'DG Cement Supplier', lastOrder: '50 Cement Bags', payablePaisa: 12000000, tenantId: 'tenant_01' },
  { id: 'l3', vendorName: 'Chenab Sand & Crush', lastOrder: '100 Dumper Sand', payablePaisa: 25000000, tenantId: 'tenant_02' },
];

const INITIAL_INVENTORY: InventoryItem[] = [
  { id: 'i1', name: 'DG Cement', quantity: '25 Bags', tenantId: 'tenant_01' },
  { id: 'i2', name: 'Steel Rebar (60 Grade)', quantity: '4.5 Tons', tenantId: 'tenant_01' },
  { id: 'i3', name: 'Red Bricks (A-Grade)', quantity: '10,000 Bricks', tenantId: 'tenant_01' },
];

const getStorage = <T,>(key: string, fallback: T): T => {
  const saved = localStorage.getItem(key);
  return saved ? JSON.parse(saved) : fallback;
};

export function App() {
  const [tenant, setTenant] = useState<'tenant_01' | 'tenant_02'>('tenant_01');
  const [role, setRole] = useState<'OWNER' | 'WORKER'>('OWNER');

  const [projects, setProjects] = useState<Project[]>(() => getStorage('banaao_projects', INITIAL_PROJECTS));
  const [ledgers, setLedgers] = useState<VendorLedger[]>(() => getStorage('banaao_ledgers', INITIAL_LEDGERS));
  const [inventory, setInventory] = useState<InventoryItem[]>(() => getStorage('banaao_inventory', INITIAL_INVENTORY));
  const [wallets, setWallets] = useState<Record<string, number>>(() =>
    getStorage('banaao_wallets', { tenant_01: 500000000, tenant_02: 120000000 })
  );

  // Form Inputs
  const [projectName, setProjectName] = useState('');
  const [projectBudget, setProjectBudget] = useState('');
  const [customPayAmounts, setCustomPayAmounts] = useState<Record<string, string>>({});

  // Add Vendor Form State
  const [newVendorName, setNewVendorName] = useState('');
  const [newLastOrder, setNewLastOrder] = useState('');
  const [newPayablePKR, setNewPayablePKR] = useState('');

  useEffect(() => {
    localStorage.setItem('banaao_projects', JSON.stringify(projects));
    localStorage.setItem('banaao_ledgers', JSON.stringify(ledgers));
    localStorage.setItem('banaao_inventory', JSON.stringify(inventory));
    localStorage.setItem('banaao_wallets', JSON.stringify(wallets));
  }, [projects, ledgers, inventory, wallets]);

  const activeProjects = projects.filter((p) => p.tenantId === tenant);
  const activeLedgers = ledgers.filter((l) => l.tenantId === tenant);
  const activeInventory = inventory.filter((i) => i.tenantId === tenant);

  const formatPKR = (paisa: number) => {
    return `PKR ${(paisa / 100).toLocaleString('en-PK', { minimumFractionDigits: 2 })}`;
  };

  const handleCreateProject = () => {
    if (!projectName || !projectBudget || role === 'WORKER') return;
    const budgetPaisa = Math.round(parseFloat(projectBudget) * 100);
    const newProj: Project = {
      id: `p_${Date.now()}`,
      name: projectName,
      budgetPaisa,
      tenantId: tenant,
    };
    setProjects([...projects, newProj]);
    setProjectName('');
    setProjectBudget('');
  };

  const handleAddVendor = () => {
    if (!newVendorName || !newPayablePKR || role === 'WORKER') return;
    const payablePaisa = Math.round(parseFloat(newPayablePKR) * 100);
    const newLedger: VendorLedger = {
      id: `l_${Date.now()}`,
      vendorName: newVendorName,
      lastOrder: newLastOrder || 'General Supplies',
      payablePaisa,
      tenantId: tenant,
    };
    setLedgers([...ledgers, newLedger]);
    setNewVendorName('');
    setNewLastOrder('');
    setNewPayablePKR('');
  };

  const handlePayVendor = (id: string) => {
    if (role === 'WORKER') return;
    const amountStr = customPayAmounts[id] || '50000';
    const amountPaisa = Math.round(parseFloat(amountStr) * 100);

    const targetLedger = ledgers.find((l) => l.id === id);
    if (!targetLedger || targetLedger.payablePaisa < amountPaisa) return;

    setLedgers(
      ledgers.map((l) => (l.id === id ? { ...l, payablePaisa: l.payablePaisa - amountPaisa } : l))
    );

    setWallets({
      ...wallets,
      [tenant]: (wallets[tenant] || 0) - amountPaisa,
    });

    setCustomPayAmounts({ ...customPayAmounts, [id]: '' });
  };

  return (
    <div style={{ padding: '24px', fontFamily: 'sans-serif', backgroundColor: '#f4f6f8', minHeight: '100vh' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto', backgroundColor: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
        
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1px solid #eee', paddingBottom: '16px' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '24px', color: '#111827' }}>Banaao.pk ERP Architecture</h1>
            <p style={{ margin: '4px 0 0', color: '#6b7280', fontSize: '14px' }}>Multi-Tenant Construction SaaS & Udhaar Ledger System</p>
          </div>
          <div style={{ display: 'flex', gap: '16px' }}>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 'bold', display: 'block' }}>Active Tenant:</label>
              <select value={tenant} onChange={(e) => setTenant(e.target.value as any)} style={{ padding: '6px 12px', borderRadius: '6px' }}>
                <option value="tenant_01">Tenant 1 (Main Builder)</option>
                <option value="tenant_02">Tenant 2 (Sub Contractor)</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 'bold', display: 'block' }}>RBAC Role:</label>
              <select value={role} onChange={(e) => setRole(e.target.value as any)} style={{ padding: '6px 12px', borderRadius: '6px' }}>
                <option value="OWNER">Owner (Full Access)</option>
                <option value="WORKER">Worker (Read Only)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Top Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '24px' }}>
          <div style={{ padding: '16px', backgroundColor: '#f9fafb', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
            <span style={{ fontSize: '12px', color: '#6b7280', fontWeight: 'bold' }}>ESCROW WALLET BALANCE</span>
            <h2 style={{ margin: '8px 0 0', color: '#047857' }}>{formatPKR(wallets[tenant] || 0)}</h2>
          </div>
          <div style={{ padding: '16px', backgroundColor: '#f9fafb', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
            <span style={{ fontSize: '12px', color: '#6b7280', fontWeight: 'bold' }}>METERING API QUOTA</span>
            <h2 style={{ margin: '8px 0 0', color: '#2563eb' }}>4210 / 10,000 reqs</h2>
          </div>
          <div style={{ padding: '16px', backgroundColor: '#f9fafb', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
            <span style={{ fontSize: '12px', color: '#6b7280', fontWeight: 'bold' }}>STORAGE USAGE</span>
            <h2 style={{ margin: '8px 0 0', color: '#7c3aed' }}>240 MB Persistent</h2>
          </div>
        </div>

        {/* Add Project Form */}
        <div style={{ padding: '16px', backgroundColor: '#f0fdf4', borderRadius: '8px', marginBottom: '24px', border: '1px solid #bbf7d0' }}>
          <h3 style={{ margin: '0 0 12px', fontSize: '16px', color: '#166534' }}>Add Construction Site Project</h3>
          <div style={{ display: 'flex', gap: '12px' }}>
            <input type="text" placeholder="Project Name (e.g. Executive Tower)" value={projectName} onChange={(e) => setProjectName(e.target.value)} style={{ flex: 2, padding: '8px 12px', borderRadius: '6px', border: '1px solid #ccc' }} />
            <input type="number" placeholder="Budget in PKR" value={projectBudget} onChange={(e) => setProjectBudget(e.target.value)} style={{ flex: 1, padding: '8px 12px', borderRadius: '6px', border: '1px solid #ccc' }} />
            <button onClick={handleCreateProject} disabled={role === 'WORKER'} style={{ padding: '8px 16px', backgroundColor: role === 'WORKER' ? '#9ca3af' : '#059669', color: '#fff', border: 'none', borderRadius: '6px', cursor: role === 'WORKER' ? 'not-allowed' : 'pointer' }}>+ Create Project</button>
          </div>
        </div>

        {/* Projects & Inventory Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
          <div>
            <h3>Active Projects ({activeProjects.length})</h3>
            {activeProjects.map((p) => (
              <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', backgroundColor: '#f9fafb', borderRadius: '6px', marginBottom: '8px', border: '1px solid #e5e7eb' }}>
                <span style={{ fontWeight: 'bold' }}>{p.name}</span>
                <span style={{ color: '#059669', fontWeight: 'bold' }}>{formatPKR(p.budgetPaisa)}</span>
              </div>
            ))}
          </div>

          <div>
            <h3>Site Inventory On-Hand</h3>
            {activeInventory.map((item) => (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', backgroundColor: '#f9fafb', borderRadius: '6px', marginBottom: '8px', border: '1px solid #e5e7eb' }}>
                <span>{item.name}</span>
                <span style={{ backgroundColor: '#dbeafe', color: '#1e40af', padding: '2px 8px', borderRadius: '4px', fontWeight: 'bold' }}>{item.quantity}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Vendor Udhaar Ledger */}
        <div style={{ marginTop: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ margin: 0 }}>Vendor Udhaar Ledger</h3>
          </div>

          {/* Add New Vendor Entry */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', backgroundColor: '#f8fafc', padding: '12px', borderRadius: '8px' }}>
            <input type="text" placeholder="Vendor Name (e.g. Chenab Sand Supplier)" value={newVendorName} onChange={(e) => setNewVendorName(e.target.value)} style={{ flex: 2, padding: '6px 10px', borderRadius: '4px', border: '1px solid #ccc' }} />
            <input type="text" placeholder="Item / Order Details" value={newLastOrder} onChange={(e) => setNewLastOrder(e.target.value)} style={{ flex: 2, padding: '6px 10px', borderRadius: '4px', border: '1px solid #ccc' }} />
            <input type="number" placeholder="Total Payable (PKR)" value={newPayablePKR} onChange={(e) => setNewPayablePKR(e.target.value)} style={{ flex: 1, padding: '6px 10px', borderRadius: '4px', border: '1px solid #ccc' }} />
            <button onClick={handleAddVendor} disabled={role === 'WORKER'} style={{ padding: '6px 14px', backgroundColor: role === 'WORKER' ? '#9ca3af' : '#2563eb', color: '#fff', border: 'none', borderRadius: '4px' }}>+ Add Entry</button>
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ textAlign: 'left', backgroundColor: '#f9fafb', borderBottom: '2px solid #e5e7eb' }}>
                <th style={{ padding: '12px' }}>Vendor Name</th>
                <th style={{ padding: '12px' }}>Last Order</th>
                <th style={{ padding: '12px' }}>Payable Balance</th>
                <th style={{ padding: '12px', width: '280px' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {activeLedgers.map((l) => (
                <tr key={l.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                  <td style={{ padding: '12px', fontWeight: 'bold' }}>{l.vendorName}</td>
                  <td style={{ padding: '12px', color: '#6b7280' }}>{l.lastOrder}</td>
                  <td style={{ padding: '12px', color: '#dc2626', fontWeight: 'bold' }}>{formatPKR(l.payablePaisa)}</td>
                  <td style={{ padding: '12px' }}>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <input
                        type="number"
                        placeholder="Amount"
                        value={customPayAmounts[l.id] || ''}
                        onChange={(e) => setCustomPayAmounts({ ...customPayAmounts, [l.id]: e.target.value })}
                        style={{ width: '100px', padding: '4px 8px', borderRadius: '4px', border: '1px solid #ccc' }}
                      />
                      <button
                        onClick={() => handlePayVendor(l.id)}
                        disabled={role === 'WORKER' || l.payablePaisa <= 0}
                        style={{ padding: '6px 12px', backgroundColor: role === 'WORKER' || l.payablePaisa <= 0 ? '#9ca3af' : '#1e1b4b', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                      >
                        Pay Amount
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}