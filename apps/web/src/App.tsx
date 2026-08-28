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
  projectId: string;
}

interface InventoryItem {
  id: string;
  name: string;
  quantity: string;
  tenantId: string;
  projectId: string;
}

const INITIAL_PROJECTS: Project[] = [
  { id: 'p1', name: 'Gulberg Heights Villa', budgetPaisa: 1500000000, tenantId: 'tenant_01' },
  { id: 'p2', name: 'DHA Commercial Plaza', budgetPaisa: 4500000000, tenantId: 'tenant_01' },
  { id: 'p3', name: 'Bahria Town Sub-site', budgetPaisa: 800000000, tenantId: 'tenant_02' },
];

const INITIAL_LEDGERS: VendorLedger[] = [
  { id: 'l1', vendorName: 'Bismillah Steel Mill', lastOrder: '25 Tons Rebar', payablePaisa: 45000000, tenantId: 'tenant_01', projectId: 'p1' },
  { id: 'l2', vendorName: 'DG Cement Supplier', lastOrder: '50 Cement Bags', payablePaisa: 12000000, tenantId: 'tenant_01', projectId: 'p1' },
  { id: 'l3', vendorName: 'Punjab Brick Kiln', lastOrder: '15,000 Red Bricks', payablePaisa: 22000000, tenantId: 'tenant_01', projectId: 'p2' },
  { id: 'l4', vendorName: 'Chenab Sand & Crush', lastOrder: '100 Dumper Sand', payablePaisa: 25000000, tenantId: 'tenant_02', projectId: 'p3' },
];

const INITIAL_INVENTORY: InventoryItem[] = [
  { id: 'i1', name: 'DG Cement', quantity: '25 Bags', tenantId: 'tenant_01', projectId: 'p1' },
  { id: 'i2', name: 'Steel Rebar (60 Grade)', quantity: '4.5 Tons', tenantId: 'tenant_01', projectId: 'p1' },
  { id: 'i3', name: 'A-Grade Red Bricks', quantity: '15,000 Bricks', tenantId: 'tenant_01', projectId: 'p2' },
  { id: 'i4', name: 'Crushed Stone (Bajar)', quantity: '80 Dumpers', tenantId: 'tenant_02', projectId: 'p3' },
];

const getStorage = <T,>(key: string, fallback: T): T => {
  const saved = localStorage.getItem(key);
  return saved ? JSON.parse(saved) : fallback;
};

export function App() {
  const [tenant, setTenant] = useState<'tenant_01' | 'tenant_02'>('tenant_01');
  const [role, setRole] = useState<'OWNER' | 'WORKER'>('OWNER');

  const [projects, setProjects] = useState<Project[]>(() => getStorage('banaao_projects_v2', INITIAL_PROJECTS));
  const [ledgers, setLedgers] = useState<VendorLedger[]>(() => getStorage('banaao_ledgers_v2', INITIAL_LEDGERS));
  const [inventory, setInventory] = useState<InventoryItem[]>(() => getStorage('banaao_inventory_v2', INITIAL_INVENTORY));
  const [wallets, setWallets] = useState<Record<string, number>>(() =>
    getStorage('banaao_wallets_v2', { tenant_01: 500000000, tenant_02: 120000000 })
  );

  // Selected Project State
  const activeProjects = projects.filter((p) => p.tenantId === tenant);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('p1');

  // Switch selected project automatically if tenant changes
  useEffect(() => {
    const firstProj = projects.find((p) => p.tenantId === tenant);
    if (firstProj) {
      setSelectedProjectId(firstProj.id);
    }
  }, [tenant]);

  // Form Inputs
  const [projectName, setProjectName] = useState('');
  const [projectBudget, setProjectBudget] = useState('');
  const [customPayAmounts, setCustomPayAmounts] = useState<Record<string, string>>({});

  // Add Vendor Inputs
  const [newVendorName, setNewVendorName] = useState('');
  const [newLastOrder, setNewLastOrder] = useState('');
  const [newPayablePKR, setNewPayablePKR] = useState('');

  // Add Inventory Inputs
  const [newItemName, setNewItemName] = useState('');
  const [newItemQty, setNewItemQty] = useState('');

  useEffect(() => {
    localStorage.setItem('banaao_projects_v2', JSON.stringify(projects));
    localStorage.setItem('banaao_ledgers_v2', JSON.stringify(ledgers));
    localStorage.setItem('banaao_inventory_v2', JSON.stringify(inventory));
    localStorage.setItem('banaao_wallets_v2', JSON.stringify(wallets));
  }, [projects, ledgers, inventory, wallets]);

  const selectedProject = projects.find((p) => p.id === selectedProjectId);

  // Filtered specifically by Tenant AND Selected Project
  const selectedProjectLedgers = ledgers.filter(
    (l) => l.tenantId === tenant && l.projectId === selectedProjectId
  );
  const selectedProjectInventory = inventory.filter(
    (i) => i.tenantId === tenant && i.projectId === selectedProjectId
  );

  const formatPKR = (paisa: number) => {
    return `PKR ${(paisa / 100).toLocaleString('en-PK', { minimumFractionDigits: 2 })}`;
  };

  const handleCreateProject = () => {
    if (!projectName || !projectBudget || role === 'WORKER') return;
    const budgetPaisa = Math.round(parseFloat(projectBudget) * 100);
    const newId = `p_${Date.now()}`;
    const newProj: Project = {
      id: newId,
      name: projectName,
      budgetPaisa,
      tenantId: tenant,
    };
    setProjects([...projects, newProj]);
    setSelectedProjectId(newId); // Automatically open newly created project!
    setProjectName('');
    setProjectBudget('');
  };

  const handleAddVendor = () => {
    if (!newVendorName || !newPayablePKR || !selectedProjectId || role === 'WORKER') return;
    const payablePaisa = Math.round(parseFloat(newPayablePKR) * 100);
    const newLedger: VendorLedger = {
      id: `l_${Date.now()}`,
      vendorName: newVendorName,
      lastOrder: newLastOrder || 'General Supplies',
      payablePaisa,
      tenantId: tenant,
      projectId: selectedProjectId,
    };
    setLedgers([...ledgers, newLedger]);
    setNewVendorName('');
    setNewLastOrder('');
    setNewPayablePKR('');
  };

  const handleAddInventory = () => {
    if (!newItemName || !newItemQty || !selectedProjectId || role === 'WORKER') return;
    const newItem: InventoryItem = {
      id: `i_${Date.now()}`,
      name: newItemName,
      quantity: newItemQty,
      tenantId: tenant,
      projectId: selectedProjectId,
    };
    setInventory([...inventory, newItem]);
    setNewItemName('');
    setNewItemQty('');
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
            <input type="text" placeholder="Project Name (e.g. Book Shop Site)" value={projectName} onChange={(e) => setProjectName(e.target.value)} style={{ flex: 2, padding: '8px 12px', borderRadius: '6px', border: '1px solid #ccc' }} />
            <input type="number" placeholder="Budget in PKR (e.g. 1000000)" value={projectBudget} onChange={(e) => setProjectBudget(e.target.value)} style={{ flex: 1, padding: '8px 12px', borderRadius: '6px', border: '1px solid #ccc' }} />
            <button onClick={handleCreateProject} disabled={role === 'WORKER'} style={{ padding: '8px 16px', backgroundColor: role === 'WORKER' ? '#9ca3af' : '#059669', color: '#fff', border: 'none', borderRadius: '6px', cursor: role === 'WORKER' ? 'not-allowed' : 'pointer' }}>+ Create Project</button>
          </div>
        </div>

        {/* Projects List & Selection */}
        <div style={{ marginBottom: '24px' }}>
          <h3>Select Active Project ({activeProjects.length}) <span style={{ fontSize: '12px', color: '#6b7280', fontWeight: 'normal' }}>(Click on a project to view its specific Inventory & Vendor Ledger)</span></h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }}>
            {activeProjects.map((p) => {
              const isSelected = p.id === selectedProjectId;
              return (
                <div
                  key={p.id}
                  onClick={() => setSelectedProjectId(p.id)}
                  style={{
                    padding: '16px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    border: isSelected ? '2px solid #059669' : '1px solid #e5e7eb',
                    backgroundColor: isSelected ? '#ecfdf5' : '#f9fafb',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 'bold', fontSize: '15px' }}>{p.name}</span>
                    {isSelected && <span style={{ fontSize: '10px', backgroundColor: '#059669', color: '#fff', padding: '2px 6px', borderRadius: '4px' }}>SELECTED</span>}
                  </div>
                  <div style={{ color: '#059669', fontWeight: 'bold', marginTop: '8px' }}>{formatPKR(p.budgetPaisa)}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Active Selected Project Context */}
        {selectedProject ? (
          <div style={{ backgroundColor: '#f8fafc', padding: '20px', borderRadius: '10px', border: '1px solid #cbd5e1' }}>
            <h2 style={{ margin: '0 0 16px', color: '#1e293b', borderBottom: '2px solid #059669', paddingBottom: '8px' }}>
              Project: <span style={{ color: '#059669' }}>{selectedProject.name}</span>
            </h2>

            {/* Grid for Inventory & Add Inventory */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
              <div>
                <h3>Site Inventory On-Hand</h3>
                {selectedProjectInventory.length === 0 ? (
                  <p style={{ color: '#9ca3af', fontSize: '14px' }}>No inventory logged for this project yet.</p>
                ) : (
                  selectedProjectInventory.map((item) => (
                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', backgroundColor: '#fff', borderRadius: '6px', marginBottom: '8px', border: '1px solid #e2e8f0' }}>
                      <span>{item.name}</span>
                      <span style={{ backgroundColor: '#dbeafe', color: '#1e40af', padding: '2px 8px', borderRadius: '4px', fontWeight: 'bold' }}>{item.quantity}</span>
                    </div>
                  ))
                )}
              </div>

              <div>
                <h3>+ Add Material / Inventory</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <input type="text" placeholder="Material Name (e.g. Red Bricks, Sand, Electrical)" value={newItemName} onChange={(e) => setNewItemName(e.target.value)} style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }} />
                  <input type="text" placeholder="Quantity (e.g. 5000 Bricks, 20 Dumpers)" value={newItemQty} onChange={(e) => setNewItemQty(e.target.value)} style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }} />
                  <button onClick={handleAddInventory} disabled={role === 'WORKER'} style={{ padding: '8px', backgroundColor: role === 'WORKER' ? '#9ca3af' : '#0284c7', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Add Material to Site</button>
                </div>
              </div>
            </div>

            {/* Vendor Udhaar Ledger */}
            <div>
              <h3>Vendor Udhaar Ledger ({selectedProject.name})</h3>

              {/* Add New Vendor Entry */}
              <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', backgroundColor: '#fff', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <input type="text" placeholder="Vendor Name (e.g. Electric Supplier)" value={newVendorName} onChange={(e) => setNewVendorName(e.target.value)} style={{ flex: 2, padding: '6px 10px', borderRadius: '4px', border: '1px solid #ccc' }} />
                <input type="text" placeholder="Order Details (e.g. Copper Wires)" value={newLastOrder} onChange={(e) => setNewLastOrder(e.target.value)} style={{ flex: 2, padding: '6px 10px', borderRadius: '4px', border: '1px solid #ccc' }} />
                <input type="number" placeholder="Payable PKR" value={newPayablePKR} onChange={(e) => setNewPayablePKR(e.target.value)} style={{ flex: 1, padding: '6px 10px', borderRadius: '4px', border: '1px solid #ccc' }} />
                <button onClick={handleAddVendor} disabled={role === 'WORKER'} style={{ padding: '6px 14px', backgroundColor: role === 'WORKER' ? '#9ca3af' : '#2563eb', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>+ Add Udhaar Entry</button>
              </div>

              <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: '#fff', borderRadius: '8px', overflow: 'hidden' }}>
                <thead>
                  <tr style={{ textAlign: 'left', backgroundColor: '#f1f5f9', borderBottom: '2px solid #e2e8f0' }}>
                    <th style={{ padding: '12px' }}>Vendor Name</th>
                    <th style={{ padding: '12px' }}>Last Order</th>
                    <th style={{ padding: '12px' }}>Payable Balance</th>
                    <th style={{ padding: '12px', width: '260px' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedProjectLedgers.length === 0 ? (
                    <tr>
                      <td colSpan={4} style={{ padding: '16px', textAlign: 'center', color: '#9ca3af' }}>No vendor udhaar entries for this project.</td>
                    </tr>
                  ) : (
                    selectedProjectLedgers.map((l) => (
                      <tr key={l.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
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
                              style={{ width: '90px', padding: '4px 8px', borderRadius: '4px', border: '1px solid #ccc' }}
                            />
                            <button
                              onClick={() => handlePayVendor(l.id)}
                              disabled={role === 'WORKER' || l.payablePaisa <= 0}
                              style={{ padding: '6px 12px', backgroundColor: role === 'WORKER' || l.payablePaisa <= 0 ? '#9ca3af' : '#1e1b4b', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                            >
                              Pay
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <p>Please select a project above.</p>
        )}

      </div>
    </div>
  );
}