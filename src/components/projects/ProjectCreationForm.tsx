import React, { useState, useRef } from 'react';
import {
  DollarSign,
  MapPin,
  Users,
  Eye,
  EyeOff,
  Briefcase,
  CheckCircle2,
  Clock,
  Building2,
  Mail,
  User,
  Globe,
  Search,
  ImagePlus,
  X
} from 'lucide-react';

// --- UI PRIMITIVES (SHADCN STYLE) ---
const Card = ({ children, className }: { children: React.ReactNode, className?: string }) => (
  <div className={`bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden ${className}`}>{children}</div>
);
const CardHeader = ({ title, icon: Icon }: { title: string, icon?: any }) => (
  <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex items-center gap-2">
    {Icon && <Icon className="w-5 h-5 text-slate-800" />}
    <h3 className="font-semibold text-slate-800">{title}</h3>
  </div>
);
const CardContent = ({ children, className }: { children: React.ReactNode, className?: string }) => (
  <div className={`p-6 ${className}`}>{children}</div>
);
const Label = ({ children }: { children: React.ReactNode }) => (
  <label className="block text-sm font-medium text-slate-700 mb-1.5">{children}</label>
);

// --- UPDATED INPUT GROUP COMPONENTS ---
const InputGroup = ({ children, className = "" }: { children: React.ReactNode, className?: string }) => (
  <div className={`relative flex items-center w-full ${className}`}>{children}</div>
);
const InputGroupAddon = ({ children }: { children: React.ReactNode }) => (
  <div className="absolute left-3 flex items-center pointer-events-none z-10">
    {children}
  </div>
);
const InputGroupInput = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input
    {...props}
    className={`w-full pl-10 pr-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 text-sm transition-all ${props.className}`}
  />
);

const Input = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input {...props} className={`w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 text-sm transition-all ${props.className}`} />
);
const Textarea = (props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <textarea {...props} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 text-sm transition-all min-h-[100px]" />
);
const Select = ({ value, onChange, options, disabled = false }: { value: string, onChange: (val: string) => void, options: (string | { label: string, value: string })[], disabled?: boolean }) => (
  <select
    value={value}
    onChange={(e) => onChange(e.target.value)}
    disabled={disabled}
    className={`w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 text-sm bg-white ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
  >
    {options.map((opt, i) => {
      const isString = typeof opt === 'string';
      const val = isString ? opt : (opt as any).value;
      const label = isString ? opt : (opt as any).label;
      return <option key={i} value={val}>{label}</option>;
    })}
  </select>
);
// const Switch = ({ checked, onCheckedChange }: { checked: boolean, onCheckedChange: (c: boolean) => void }) => (
//   <button 
//     type="button"
//     onClick={() => onCheckedChange(!checked)}
//     className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-slate-500 ${checked ? 'bg-slate-600' : 'bg-slate-200'}`}
//   >
//     <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
//   </button>
// );
const Badge = ({ children, variant = 'default' }: { children: React.ReactNode, variant?: 'default' | 'warning' }) => {
  const styles = variant === 'warning' ? 'bg-amber-100 text-amber-800 border-amber-200' : 'bg-slate-100 text-slate-800 border-slate-200';
  return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles}`}>{children}</span>;
};

const LOCATION_CONFIG: Record<string, { currency: string, locale: string, symbol: string, code: string }> = {
  'USA': { currency: 'USD', locale: 'en-US', symbol: '$', code: 'US' },
  'Australia': { currency: 'AUD', locale: 'en-AU', symbol: '$', code: 'AU' },
  'UAE': { currency: 'AED', locale: 'en-AE', symbol: 'د.إ', code: 'AE' },
  'India': { currency: 'INR', locale: 'en-IN', symbol: '₹', code: 'IN' },
};

export default function ProjectCreationForm() {
  const [customersList, setCustomersList] = useState([
    { id: 'CUST-001', orgName: 'Preston City Developments', contact: 'Alex Rivera', email: 'alex@skyline.com' },
    { id: 'CUST-002', orgName: 'Green Valley Estates', contact: 'Michael Ross', email: 'm.ross@gvalley.com' },
    { id: 'CUST-003', orgName: 'TechHub Global', contact: 'Emily White', email: 'emily@techhub.io' },
  ]);
  const [isCreatingNewCustomer, setIsCreatingNewCustomer] = useState(false);
  const [newCustomerData, setNewCustomerData] = useState({ orgName: '', contact: '', email: '' });

  const [formData, setFormData] = useState({
    location: 'USA', siteAddress: '', clientName: '', clientContactPerson: '',
    clientEmail: '', projectName: '', projectDescription: '', projectType: 'Construction',
    totalBudget: 1000000, totalBudgetIndia: 0, visibilityPercent: 100, variationAllowed: false, variationLimit: 0,
    pmAssigned: '', startDate: '', endDate: '', shortCode: '',
    profileImage: '' as string,
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData(prev => ({ ...prev, profileImage: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const currentConfig = LOCATION_CONFIG[formData.location];

  const handleClientChange = (val: string) => {
    if (val === '__NEW__') {
      setIsCreatingNewCustomer(true);
      setFormData({ ...formData, clientName: '', clientContactPerson: '', clientEmail: '' });
    } else if (val === '') {
      setIsCreatingNewCustomer(false);
      setFormData({ ...formData, clientName: '', clientContactPerson: '', clientEmail: '' });
    } else {
      setIsCreatingNewCustomer(false);
      const customer = customersList.find(c => c.orgName === val);
      if (customer) {
        setFormData({ ...formData, clientName: customer.orgName, clientContactPerson: customer.contact, clientEmail: customer.email });
      } else {
        setFormData({ ...formData, clientName: val, clientContactPerson: '', clientEmail: '' });
      }
    }
  };

  const handleSaveNewCustomer = () => {
    if (newCustomerData.orgName.trim() === '') return;
    const newCustomer = {
      id: `CUST-00${customersList.length + 1}`,
      orgName: newCustomerData.orgName,
      contact: newCustomerData.contact,
      email: newCustomerData.email
    };
    setCustomersList([...customersList, newCustomer]);
    setFormData({
      ...formData,
      clientName: newCustomer.orgName,
      clientContactPerson: newCustomer.contact,
      clientEmail: newCustomer.email
    });
    setIsCreatingNewCustomer(false);
    setNewCustomerData({ orgName: '', contact: '', email: '' });
  };

  const formatMoney = (amount: number) => new Intl.NumberFormat(currentConfig.locale, { style: 'currency', currency: currentConfig.currency, maximumFractionDigits: 0 }).format(amount);
  const pmVisibleBudget = formData.totalBudget * (formData.visibilityPercent / 100);
  const hiddenBudget = formData.totalBudget - pmVisibleBudget;

  const calculateDuration = () => {
    if (!formData.startDate || !formData.endDate) return 'TBD';
    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    const diffDays = Math.ceil(Math.abs(end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return `${Math.floor(diffDays / 30)} Months (${diffDays} Days)`;
  };

  return (
    <div className="space-y-6">
      {/* SECTION 1: REGIONAL SETTINGS */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Project Creation Form</h1>
        <p className="text-slate-500 mt-2">Executive control panel for project initiation and financial governance.</p>
      </div>
      <Card>
        <CardHeader title="Regional Settings" icon={Globe} />
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <Label>Operating Region</Label>
            <Select options={Object.keys(LOCATION_CONFIG)} value={formData.location} onChange={(val) => setFormData(p => ({ ...p, location: val }))} />
          </div>
          <div>
            <Label>Currency</Label>
            <div className="px-3 py-2 bg-slate-100 border border-slate-200 rounded-md text-slate-500 text-sm font-mono flex items-center justify-between">
              <span>{currentConfig.currency}</span><span className="font-bold">{currentConfig.symbol}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* SECTION 2: CLIENT INFORMATION */}
      <Card>
        <CardHeader title="Client Information" icon={Building2} />
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <Label>Client Organization</Label>
              <Select
                options={[
                  { label: 'Select Client...', value: '' },
                  ...customersList.map(c => ({ label: c.orgName, value: c.orgName })),
                  { label: '+ Add New Customer', value: '__NEW__' }
                ]}
                value={isCreatingNewCustomer ? '__NEW__' : formData.clientName}
                onChange={handleClientChange}
              />
            </div>
          </div>

          {!isCreatingNewCustomer && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div>
                <Label>Point of Contact</Label>
                <InputGroup>
                  <InputGroupAddon><User className="w-4 h-4 text-slate-400" /></InputGroupAddon>
                  <InputGroupInput
                    placeholder="Full Name"
                    value={formData.clientContactPerson}
                    onChange={(e) => setFormData({ ...formData, clientContactPerson: e.target.value })}
                    disabled={true}
                    className="bg-slate-50 text-slate-500"
                  />
                </InputGroup>
              </div>
              <div>
                <Label>Contact Email</Label>
                <InputGroup>
                  <InputGroupAddon><Mail className="w-4 h-4 text-slate-400" /></InputGroupAddon>
                  <InputGroupInput
                    placeholder="email@client.com"
                    value={formData.clientEmail}
                    onChange={(e) => setFormData({ ...formData, clientEmail: e.target.value })}
                    disabled={true}
                    className="bg-slate-50 text-slate-500"
                  />
                </InputGroup>
              </div>
            </div>
          )}

          {isCreatingNewCustomer && (
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-lg space-y-4">
              <h4 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                Create New Customer
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <Label>New Organization Name</Label>
                  <InputGroup>
                    <InputGroupAddon><Building2 className="w-4 h-4 text-slate-400" /></InputGroupAddon>
                    <InputGroupInput
                      placeholder="Organization Name"
                      value={newCustomerData.orgName}
                      onChange={(e) => setNewCustomerData({ ...newCustomerData, orgName: e.target.value })}
                    />
                  </InputGroup>
                </div>
                <div>
                  <Label>Point of Contact</Label>
                  <InputGroup>
                    <InputGroupAddon><User className="w-4 h-4 text-slate-400" /></InputGroupAddon>
                    <InputGroupInput
                      placeholder="Full Name"
                      value={newCustomerData.contact}
                      onChange={(e) => setNewCustomerData({ ...newCustomerData, contact: e.target.value })}
                    />
                  </InputGroup>
                </div>
                <div>
                  <Label>Contact Email</Label>
                  <InputGroup>
                    <InputGroupAddon><Mail className="w-4 h-4 text-slate-400" /></InputGroupAddon>
                    <InputGroupInput
                      placeholder="email@client.com"
                      value={newCustomerData.email}
                      onChange={(e) => setNewCustomerData({ ...newCustomerData, email: e.target.value })}
                    />
                  </InputGroup>
                </div>
                <div className="md:col-span-2 flex justify-end gap-2 mt-2">
                  <button
                    type="button"
                    onClick={() => { setIsCreatingNewCustomer(false); handleClientChange(''); }}
                    className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-200 rounded-md transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveNewCustomer}
                    disabled={!newCustomerData.orgName.trim()}
                    className="px-4 py-2 text-sm bg-slate-800 text-white rounded-md hover:bg-slate-700 transition-colors disabled:opacity-50"
                  >
                    Save & Select Customer
                  </button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* SECTION 3: PROJECT SCOPE */}
      <Card>
        <CardHeader title="Project & Definition" icon={Briefcase} />
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* PROJECT PROFILE IMAGE */}
          <div className="md:col-span-2 flex items-start gap-6">
            <div className="shrink-0">
              <Label>Project Image</Label>
              <div className="relative group mt-1">
                {formData.profileImage ? (
                  <div className="relative w-28 h-28 rounded-xl overflow-hidden border-2 border-slate-200 shadow-sm">
                    <img
                      src={formData.profileImage}
                      alt="Project"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setFormData(prev => ({ ...prev, profileImage: '' })); }}
                      className="absolute top-1 right-1 p-1 bg-black/50 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/70 z-10"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/30 transition-all cursor-pointer"
                    >
                      <span className="text-white text-[10px] font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">Change</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-28 h-28 rounded-xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center gap-2 hover:border-slate-400 hover:bg-slate-50 transition-all cursor-pointer group"
                  >
                    <ImagePlus className="w-6 h-6 text-slate-400 group-hover:text-slate-500 transition-colors" />
                    <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 group-hover:text-slate-500">Add Image</span>
                  </button>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageChange}
                />
              </div>
            </div>
            <div className="flex-1 space-y-4">
              <div>
                <Label>Project Title</Label>
                <InputGroup>
                  <InputGroupAddon><Search className="w-4 h-4 text-slate-400" /></InputGroupAddon>
                  <InputGroupInput
                    placeholder="Formal name of the project"
                    value={formData.projectName}
                    onChange={(e) => setFormData({ ...formData, projectName: e.target.value })}
                  />
                </InputGroup>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label>Project Short Word (Identifier)</Label>
                  <Input
                    placeholder="e.g. MLC"
                    value={formData.shortCode}
                    onChange={(e) => setFormData({ ...formData, shortCode: e.target.value })}
                    className="rounded-md border-slate-200"
                  />
                </div>
                <div>
                  <Label>Industry Type</Label>
                  <Select options={['Hospitality', 'Interior', 'Villas', 'BIM Implementation']} value={formData.projectType} onChange={(val) => setFormData({ ...formData, projectType: val })} />
                </div>
                <div>
                  <Label>Internal Priority</Label>
                  <Select options={['Standard', 'High Priority', 'Critical Path']} value={'High Priority'} onChange={() => { }} />
                </div>
              </div>
            </div>
          </div>

          <div className="md:col-span-2">
            <Label>Site Address / Project Location</Label>
            <InputGroup>
              <InputGroupAddon><MapPin className="w-4 h-4 text-slate-400" /></InputGroupAddon>
              <InputGroupInput
                placeholder="Complete site address or GPS coordinates"
                value={formData.siteAddress}
                onChange={(e) => setFormData({ ...formData, siteAddress: e.target.value })}
              />
            </InputGroup>
          </div>
          <div className="md:col-span-2">
            <Label>Project Overview / Description</Label>
            <Textarea placeholder="Detailed objectives and deliverables..." value={formData.projectDescription} onChange={(e) => setFormData({ ...formData, projectDescription: e.target.value })} />
          </div>
        </CardContent>
      </Card>



      {/* SECTION 4: BUDGET & FINANCIAL GOVERNANCE */}
      <Card className="border-slate-100 ring-4 ring-slate-50/50">
        <CardHeader title="Financial Control" icon={DollarSign} />
        <CardContent className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <Label>Total Approved Project Budget</Label>
                <InputGroup>
                  <InputGroupAddon><span className="text-slate-500 text-sm font-bold">{currentConfig.symbol}</span></InputGroupAddon>
                  <InputGroupInput
                    type="number"
                    className="font-bold border-slate-200"
                    value={formData.totalBudget}
                    onChange={(e) => setFormData({ ...formData, totalBudget: Number(e.target.value) })}
                  />
                </InputGroup>
                <p className="text-xs text-slate-600 mt-2 font-medium">Equivalent to: {formatMoney(formData.totalBudget)}</p>
              </div>

              <div>
                <Label>Total Approved Project Budget for India (INR)</Label>
                <InputGroup>
                  <InputGroupAddon><span className="text-slate-500 text-sm font-bold">₹</span></InputGroupAddon>
                  <InputGroupInput
                    type="number"
                    className="font-bold border-slate-200"
                    value={formData.totalBudgetIndia}
                    onChange={(e) => setFormData({ ...formData, totalBudgetIndia: Number(e.target.value) })}
                  />
                </InputGroup>
                <p className="text-xs text-slate-600 mt-2 font-medium"> Equivalent to: {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(formData.totalBudgetIndia || 0)}</p>
              </div>
            </div>

            {/* REPLACED VARIATION LIMIT WITH DIRECT PERCENTAGE INPUT */}
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 flex flex-col justify-center">
              <Label>Set Visibility Percentage</Label>
              <div className="flex items-center gap-3">
                <div className="relative flex-1">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    className="w-full pl-3 pr-8 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 text-sm transition-all"
                    value={formData.visibilityPercent}
                    onChange={(e) => {
                      const val = Math.min(100, Math.max(0, Number(e.target.value)));
                      setFormData({ ...formData, visibilityPercent: val });
                    }}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-bold">%</span>
                </div>
                <div className="text-[10px] text-slate-400 font-bold uppercase leading-tight">
                  Manual<br />Override
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-6">
            <div className="flex justify-between items-end mb-6">
              <div>
                <Label>Operational Budget Visibility</Label>
                <p className="text-xs text-slate-500">Adjust the slider or enter percentage above to control PM access.</p>
              </div>
              {formData.visibilityPercent < 100 ? <Badge variant="default"> Restricted</Badge> : <Badge>Full View</Badge>}
            </div>

            <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
              <div className="flex items-center gap-6 mb-8">
                <EyeOff className="w-5 h-5 text-slate-400" />
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={formData.visibilityPercent}
                  onChange={(e) => setFormData({ ...formData, visibilityPercent: Number(e.target.value) })}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-slate-600"
                />
                <Eye className="w-5 h-5 text-slate-600" />
                <span className="font-bold text-xl w-16 text-right">{formData.visibilityPercent}%</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded-lg border-l-4 border-slate-500 shadow-sm">
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">PM Visible</div>
                  <div className="text-2xl font-bold text-slate-800">{formatMoney(pmVisibleBudget)}</div>
                </div>
                <div className={`bg-white p-4 rounded-lg border-l-4 shadow-sm ${hiddenBudget > 0 ? 'border-slate-300' : 'border-slate-300'}`}>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Director Reserve</div>
                  <div className={`text-2xl font-bold ${hiddenBudget > 0 ? 'text-slate-800' : 'text-slate-300'}`}>{formatMoney(hiddenBudget)}</div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* SECTION 5: OWNERSHIP & TIMELINE */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="Ownership" icon={Users} />
          <CardContent className="space-y-4">
            <div>
              <Label>Primary Project Manager</Label>
              <Select options={['Assign Manager...', 'Alice Johnson', 'Bob Smith']} value={formData.pmAssigned} onChange={(val) => setFormData({ ...formData, pmAssigned: val })} />
            </div>
            {/* <div className="pt-2">
              <Label>Executive Stakeholders</Label>
              <div className="flex -space-x-2">
                {[1, 2].map(i => <div key={i} className="h-8 w-8 rounded-full ring-2 ring-white bg-slate-200 flex items-center justify-center text-[10px] font-bold">DIR</div>)}
              </div>
            </div> */}
          </CardContent>
        </Card>
        <Card>
          <CardHeader title="Timeline" icon={Clock} />
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Start Date</Label><Input type="date" value={formData.startDate} onChange={(e) => setFormData({ ...formData, startDate: e.target.value })} /></div>
              <div><Label>Projected End</Label><Input type="date" value={formData.endDate} onChange={(e) => setFormData({ ...formData, endDate: e.target.value })} /></div>
            </div>
            <div className="bg-slate-50 p-3 rounded-md flex justify-between items-center border border-slate-100">
              <span className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Est. Duration:</span>
              <span className="text-sm font-bold text-slate-900">{calculateDuration()}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* FOOTER ACTIONS */}
      <div className="flex justify-end gap-4 pt-6 border-t border-slate-200">
        <button className="px-8 py-2.5 rounded-lg text-slate-600 hover:bg-slate-100 font-semibold transition-all">Cancel</button>
        <button className="px-8 py-2.5 rounded-lg bg-slate-900 text-white shadow-lg hover:bg-slate-700 font-semibold flex items-center gap-2 transition-all">
          <CheckCircle2 className="w-5 h-5" /> Initialize Project
        </button>
      </div>
    </div>
  );
}
