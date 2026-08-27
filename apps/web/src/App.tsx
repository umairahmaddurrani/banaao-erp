import { useState } from 'react';

const formatPKR = (paisa: number) => {
  return `PKR ${(paisa / 100).toLocaleString('en-PK', { minimumFractionDigits: 2 })}`;
};

interface Project {
  id: string;
  tenantId: string;
  name: string;
  budgetPaisa: number;
  status: string;
}

interface VendorLedger {
  tenantId: string;
  vendorName: string;
  balancePaisa: number;
  lastTransaction: string;
}

interface StockItem {
  tenantId: string;
  name: string;
  quantityOnHand: number;
  unit: string;
}

const INITIAL_PROJECTS: Project[] = [
  { id: 'p1', tenantId: 'tenant_01', name: 'Gulberg Heights Villa', budgetPaisa: 1500000000, status: 'ACTIVE' },
  { id: 'p2', tenantId: 'tenant_01', name: 'DHA Commercial Plaza', budgetPaisa: 4500000000, status: 'ACTIVE' },
  { id: 'p3', tenantId: 'tenant_02', name: 'Bahria Town Residency', budgetPaisa: 800000000, status: 'ACTIVE' },
];

const INITIAL_LEDGERS: VendorLedger[] = [
  { tenantId: 'tenant_01', vendorName: 'Bismillah Steel Mill', balancePaisa: 45000000, lastTransaction: '25 Bags Rebar' },
  { tenantId: 'tenant_01', vendorName: 'DG Cement Supplier', balancePaisa: 12000000, lastTransaction: '50 Cement Bags' },
  { tenantId: 'tenant_02', vendorName: 'Al-Madina Bricks', balancePaisa: 8500000, lastTransaction: '10,000 Bricks' },
];

const INITIAL_STOCK: StockItem[] = [
  { tenantId: 'tenant_01', name: 'DG Cement', quantityOnHand: 25, unit: 'Bags' },
  { tenantId: 'tenant_01', name: 'Steel Rebar (60 Grade)', quantityOnHand: 4.5, unit: 'Tons' },
  { tenantId: 'tenant_02', name: 'Red Bricks', quantityOnHand: 15000, unit: 'Pcs' },
];

export function App() {
  const [activeTenant, setActiveTenant] = useState<'tenant_01' | 'tenant_02'>('tenant_01');
  const [activeRole, setActiveRole] = useState<'OWNER' | 'WORKER'>('OWNER');

  const [projectsList, setProjectsList] = useState<Project[]>(INITIAL_PROJECTS);
  const [ledgersList, setLedgersList] = useState<VendorLedger[]>(INITIAL_LEDGERS);
  const [stockList] = useState<StockItem[]>(INITIAL_STOCK);

  const [walletBalance, setWalletBalance] = useState({ tenant_01: 500000000, tenant_02: 120000000 });
  const [apiUsage, setApiUsage] = useState({ tenant_01: 4210, tenant_02: 8900 });

  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectBudget, setNewProjectBudget] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName || !newProjectBudget) return;

    if (activeRole !== 'OWNER') {
      setErrorMessage('RBAC_FORBIDDEN: Only OWNER can create new projects.');
      return;
    }

    if (apiUsage[activeTenant] >= 10000) {
      setErrorMessage('ERR_METERING_EXCEEDED: API Call quota limit reached!');
      return;
    }

    const newProj: Project = {
      id: `p_${Date.now()}`,
      tenantId: activeTenant,
      name: newProjectName,
      budgetPaisa: Number(newProjectBudget) * 100,
      status: 'ACTIVE',
    };

    setProjectsList([...projectsList, newProj]);
    setApiUsage({ ...apiUsage, [activeTenant]: apiUsage[activeTenant] + 1 });
    setNewProjectName('');
    setNewProjectBudget('');
    setErrorMessage(null);
  };

  const handlePayVendor = (vendorName: string) => {
    if (activeRole === 'WORKER') {
      setErrorMessage('RBAC_FORBIDDEN: Worker permissions cannot trigger financial settlements.');
      return;
    }

    const payAmount = 5000000;
    if (walletBalance[activeTenant] < payAmount) {
      setErrorMessage('INSUFFICIENT_FUNDS: Tenant escrow wallet has insufficient balance.');
      return;
    }

    setWalletBalance({ ...walletBalance, [activeTenant]: walletBalance[activeTenant] - payAmount });
    setLedgersList(
      ledgersList.map((v) =>
        v.vendorName === vendorName && v.tenantId === activeTenant
          ? { ...v, balancePaisa: Math.max(0, v.balancePaisa - payAmount) }
          : v
      )
    );
    setApiUsage({ ...apiUsage, [activeTenant]: apiUsage[activeTenant] + 1 });
    setErrorMessage(null);
  };

  const projects = projectsList.filter((p) => p.tenantId === activeTenant);
  const ledgers = ledgersList.filter((v) => v.tenantId === activeTenant);
  const stock = stockList.filter((s) => s.tenantId === activeTenant);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 p-6 font-sans">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-xl shadow-sm border border-slate-200 gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Banaao.pk ERP Architecture</h1>
            <p className="text-sm text-slate-500">Multi-Tenant Construction SaaS & Udhaar Ledger System</p>
          </div>

          <div className="flex items-center gap-4 bg-slate-50 p-2 rounded-lg border border-slate-200">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Active Tenant:</label>
              <select
                value={activeTenant}
                onChange={(e) => {
                  setActiveTenant(e.target.value as any);
                  setErrorMessage(null);
                }}
                className="bg-white border border-slate-300 rounded text-sm px-2 py-1 font-medium focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="tenant_01">Tenant 1 (Main Builder)</option>
                <option value="tenant_02">Tenant 2 (Sub Contractor)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">RBAC Role:</label>
              <select
                value={activeRole}
                onChange={(e) => setActiveRole(e.target.value as any)}
                className="bg-white border border-slate-300 rounded text-sm px-2 py-1 font-medium focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="OWNER">Owner (Full Access)</option>
                <option value="WORKER">Worker (Read Only)</option>
              </select>
            </div>
          </div>
        </header>

        {errorMessage && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-lg flex justify-between items-center text-sm font-medium">
            <span>⚠️ {errorMessage}</span>
            <button onClick={() => setErrorMessage(null)} className="text-rose-500 hover:text-rose-800 font-bold">✕</button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Escrow Wallet Balance</span>
            <div className="text-xl font-bold text-slate-900 mt-1">{formatPKR(walletBalance[activeTenant])}</div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Metering API Quota</span>
            <div className="text-xl font-bold text-blue-600 mt-1">{apiUsage[activeTenant]} / 10,000 reqs</div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Storage Usage</span>
            <div className="text-xl font-bold text-indigo-600 mt-1">240 MB Persistent</div>
          </div>
        </div>

        {activeRole === 'OWNER' && (
          <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">Add Construction Site Project</h2>
            <form onSubmit={handleAddProject} className="flex flex-col md:flex-row gap-4">
              <input
                type="text"
                placeholder="Project Name (e.g. Executive Tower)"
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
                className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <input
                type="number"
                placeholder="Budget in PKR"
                value={newProjectBudget}
                onChange={(e) => setNewProjectBudget(e.target.value)}
                className="w-full md:w-48 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm px-5 py-2 rounded-lg transition shadow-sm"
              >
                + Create Project
              </button>
            </form>
          </section>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">Active Projects ({projects.length})</h2>
            <div className="space-y-3">
              {projects.map((p) => (
                <div key={p.id} className="p-4 bg-slate-50 rounded-lg border border-slate-100 flex justify-between items-center">
                  <div>
                    <h3 className="font-medium text-slate-900">{p.name}</h3>
                    <span className="inline-block mt-1 text-xs px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded font-medium">{p.status}</span>
                  </div>
                  <div className="text-right font-semibold text-emerald-600">{formatPKR(p.budgetPaisa)}</div>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">Site Inventory On-Hand</h2>
            <div className="space-y-3">
              {stock.map((s, idx) => (
                <div key={idx} className="p-4 bg-slate-50 rounded-lg border border-slate-100 flex justify-between items-center">
                  <span className="font-medium text-slate-800">{s.name}</span>
                  <span className="font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded border border-blue-100">{s.quantityOnHand} {s.unit}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-lg font-semibold text-slate-800 mb-4">Vendor Udhaar Ledger</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                <tr>
                  <th className="p-3">Vendor Name</th>
                  <th className="p-3">Last Order</th>
                  <th className="p-3">Payable Balance</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ledgers.map((v, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50">
                    <td className="p-3 font-semibold text-slate-900">{v.vendorName}</td>
                    <td className="p-3 text-slate-500">{v.lastTransaction}</td>
                    <td className="p-3 font-bold text-rose-600">{formatPKR(v.balancePaisa)}</td>
                    <td className="p-3">
                      <button
                        onClick={() => handlePayVendor(v.vendorName)}
                        className="bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 rounded text-xs font-semibold shadow-sm transition"
                      >
                        Pay 50,000 PKR
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

export default App;