import React, { useState, useRef, useEffect } from 'react';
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
  X,
  Loader2,
  Plus
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '@/store/store';
import { fetchCompanyList } from '@/store/slices/companyslice';
import { fetchCurrencyList } from '@/store/slices/currencyslice';
import { fetchCustomerList } from '@/store/slices/customerSlice';
import { fetchMicrosoftTeams } from '@/store/slices/microsoftTeamSlice';
import { createProject, resetProjectStatus, fetchProjectManagers, fetchProjectDetail, updateProject, fetchIndustryTypes } from '@/store/slices/projectSlice';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getCurrencySymbol, formatCurrency } from '@/utils/currencyUtils';
import { toast } from "sonner";
import {
  Select as ShadcnSelect,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import CustomerCreationForm from '@/components/customer/CustomerCreationForm';
import { LogoCropperModal } from '@/components/companies/LogoCropperModal';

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
const Label = ({ children, required }: { children: React.ReactNode, required?: boolean }) => (
  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
    {children}
    {required && <span className="text-red-500 ml-1">*</span>}
  </label>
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

const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>((props, ref) => (
  <input ref={ref} {...props} className={`w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 text-sm transition-all ${props.className}`} />
));
const Textarea = (props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <textarea {...props} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 text-sm transition-all min-h-[100px]" />
);
const Select = ({ value, onChange, options, disabled = false, placeholder, className, onAddCustom, searchPlaceholder = "Add new industry type...", showSearch = false }: {
  value: string | number,
  onChange: (val: string) => void,
  options: (string | { label: string; value: string | number })[],
  disabled?: boolean,
  placeholder?: string,
  className?: string,
  onAddCustom?: (val: string) => void,
  searchPlaceholder?: string,
  showSearch?: boolean,
  disableFilter?: boolean
}) => {
  const [searchValue, setSearchValue] = useState("");
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const placeholderOption = options.find(opt => typeof opt !== 'string' && (opt.value === "" || opt.value === undefined || opt.value === null)) as { label: string, value: string } | undefined;
  const effectivePlaceholder = placeholder || placeholderOption?.label || "Select...";
  const safeValue = (value === "" || value === undefined || value === null) ? undefined : value.toString();

  const displayOptions = [...options];
  if (safeValue && !displayOptions.some(opt => {
    const val = typeof opt === 'string' ? opt : opt.value?.toString();
    return val === safeValue;
  })) {
    displayOptions.push(safeValue);
  }

  const filteredOptions = displayOptions.filter(opt => {
    const isPlaceholder = typeof opt !== 'string' && (opt.value === "" || opt.value === undefined || opt.value === null);
    if (isPlaceholder) return false;

    const val = typeof opt === 'string' ? opt : opt.value?.toString();
    // Exclude __NEW__ from the scrollable list entirely since it will be in the fixed footer
    if (val === '__NEW__') return false;

    const label = typeof opt === 'string' ? opt : opt.label;
    return label.toLowerCase().includes(searchValue.toLowerCase());
  });

  const isDuplicate = options.some(opt => {
    const label = typeof opt === 'string' ? opt : (opt as any).label;
    return label.toLowerCase() === searchValue.trim().toLowerCase();
  });

  const isAddDisabled = !searchValue.trim() || isDuplicate;

  // Clear search and manage focus
  useEffect(() => {
    if (!open) {
      setSearchValue("");
    } else if (showSearch) {
      // Small timeout to ensure Radix has finished its initial focus management
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 10);
      return () => clearTimeout(timer);
    }
  }, [open, showSearch]);

  return (
    <ShadcnSelect
      key={safeValue || "empty"}
      open={open}
      onOpenChange={setOpen}
      value={safeValue}
      onValueChange={(val) => {
        if (val === 'clear_selection_internal') {
          onChange('');
        } else {
          onChange(val);
        }
        setOpen(false);
      }}
      disabled={disabled}
    >
      <SelectTrigger className={`w-full bg-white border-slate-300 rounded-md h-9 text-sm focus:ring-2 focus:ring-slate-500 transition-all ${className}`}>
        <SelectValue placeholder={effectivePlaceholder} />
      </SelectTrigger>
      <SelectContent
        className="bg-white border-slate-200"
        position="popper"
        sideOffset={4}
        fixedHeader={showSearch ? (
          <div
            className="p-2 bg-white"
            onKeyDownCapture={(e) => e.stopPropagation()}
            onPointerDownCapture={(e) => e.stopPropagation()}
          >
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <Input
                ref={inputRef}
                placeholder={searchPlaceholder}
                className="h-8 pl-8 pr-8 text-xs border-slate-200 focus:ring-1 focus:ring-slate-400"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                onKeyDownCapture={(e) => {
                  e.stopPropagation();
                  if (e.key === 'Enter' && onAddCustom && searchValue.trim()) {
                    e.preventDefault();
                    onAddCustom(searchValue.trim());
                    setSearchValue("");
                    setOpen(false);
                  }
                }}
                onKeyPressCapture={(e) => e.stopPropagation()}
                onKeyUpCapture={(e) => e.stopPropagation()}
              />
              {onAddCustom && (
                <button
                  disabled={isAddDisabled}
                  onClick={(e) => {
                    if (isAddDisabled) return;
                    e.preventDefault();
                    e.stopPropagation();
                    onAddCustom(searchValue.trim());
                    setSearchValue("");
                    setOpen(false);
                  }}
                  onPointerDownCapture={(e) => e.stopPropagation()}
                  className={`absolute right-2 top-2 h-4 w-4 transition-colors ${isAddDisabled ? 'text-slate-200 cursor-not-allowed' : 'text-slate-400 hover:text-slate-600'}`}
                  title={isDuplicate ? "Already in list" : "Add new"}
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        ) : undefined}
        fixedFooter={
          options.find(opt => (typeof opt !== 'string' && opt.value === '__NEW__')) ? (
            <div className="bg-white w-full">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onChange('__NEW__');
                  setOpen(false);
                }}
                onPointerDownCapture={(e) => e.stopPropagation()}
                className="w-full text-center flex items-center justify-center text-sm font-bold text-slate-800 py-3 hover:bg-slate-50 transition-colors"
              >
                {(options.find(opt => typeof opt !== 'string' && opt.value === '__NEW__') as any)?.label}
              </button>
            </div>
          ) : undefined
        }
      >
        <SelectGroup className="pt-1">
          {value && value !== '' && (
            <SelectItem value="clear_selection_internal" className="text-xs text-slate-400 italic mb-1 border-b border-slate-50 pb-2">
              Clear selection
            </SelectItem>
          )}
          {filteredOptions.length > 0 ? (
            filteredOptions.map((opt, i) => {
              const label = typeof opt === 'string' ? opt : (opt as any).label;
              const val = typeof opt === 'string' ? opt : (opt as any).value.toString();
              return (
                <SelectItem
                  key={i}
                  value={val}
                  className="text-sm"
                >
                  {label}
                </SelectItem>
              );
            })
          ) : (
            <SelectItem value="none" disabled className="justify-center py-2">
              <span className="text-[11px] text-slate-400 font-medium italic">
                {searchValue ? (onAddCustom ? "Click + to add new" : "No results found") : "No options available"}
              </span>
            </SelectItem>
          )}
        </SelectGroup>
      </SelectContent>
    </ShadcnSelect>
  );
};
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



export default function ProjectCreationForm() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();


  const { companies } = useSelector((state: RootState) => state.company);
  const { currencies } = useSelector((state: RootState) => state.currency);
  const { customers } = useSelector((state: RootState) => state.customer);
  const { teams: microsoftTeams } = useSelector((state: RootState) => state.microsoftTeam);
  const { loading: projectLoading, success: projectSuccess, managers, createdProject, project: projectDetail, industryTypes } = useSelector((state: RootState) => state.project);

  const [searchParams] = useSearchParams();
  const editId = searchParams.get('editProject');
  const isEditMode = !!editId;

  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [showCustomerDialog, setShowCustomerDialog] = useState(false);
  const [customerCreateError, setCustomerCreateError] = useState<string | null>(null);
  const [selectKey, setSelectKey] = useState(0);

  const [showValidationErrors, setShowValidationErrors] = useState(false);

  const initialFormState = {
    location: '', siteAddress: '', clientName: '', clientContactPerson: '',
    clientEmail: '', projectName: '', projectDescription: '', projectType: '',
    totalBudget: 0 as number | string, totalBudgetIndia: 0 as number | string, visibilityPercent: 100 as number | string, variationAllowed: false, variationLimit: 0,
    pmAssigned: [] as number[], startDate: '', endDate: '', shortCode: '',
    profileImage: '' as string,
    currency: '',
    microsoftTeamId: '',
    priority: '',
  };

  const [formData, setFormData] = useState(initialFormState);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isCropperOpen, setIsCropperOpen] = useState(false);
  const [tempImageSrc, setTempImageSrc] = useState<string | null>(null);

  useEffect(() => {
    dispatch(fetchCompanyList({ page: 1, limit: 100 }));
    dispatch(fetchCurrencyList());
    dispatch(fetchCustomerList({ page: 1, limit: 100 }));
    dispatch(fetchMicrosoftTeams());
    dispatch(fetchProjectManagers());
    dispatch(fetchIndustryTypes());

    if (editId) {
      dispatch(fetchProjectDetail({ id: editId }));
    } else {
      // If we're not in edit mode, ensure form is clean
      setFormData(initialFormState);
      setImageFile(null);
      setShowValidationErrors(false);
    }
  }, [dispatch, editId]);

  useEffect(() => {
    if (isEditMode && projectDetail) {
      const pd = projectDetail as any;
      const customerFromList = customers.find(
        (c: any) => c.id === pd.customer?.id || c.orgName === pd.customer?.orgName
      );
      const contacts: any[] =
        pd.customer?.contacts?.length
          ? pd.customer.contacts
          : (customerFromList?.contacts ?? []);
      const primaryContact = contacts.find((c: any) => c.isPrimary) || contacts[0];
      setFormData({
        ...initialFormState,
        projectName: pd.projectTitle || "",
        shortCode: pd.projectShortWord || "",
        projectType: pd.industryType || "",
        siteAddress: pd.address || "",
        projectDescription: pd.projectDescription || "",
        location: pd.companyId || "",
        currency: pd.currency?.currencyCode || "",
        microsoftTeamId: pd.teamId || "",
        clientName: pd.customer?.orgName || "",
        clientContactPerson: primaryContact?.name || "",
        clientEmail: primaryContact?.email || "",
        totalBudget: pd.contractAmount || 0,
        totalBudgetIndia: pd.indianBudget || 0,
        visibilityPercent: pd.visibilityPercentage || 100,
        startDate: pd.startDate ? pd.startDate.split('T')[0] : "",
        endDate: pd.endDate ? pd.endDate.split('T')[0] : "",
        pmAssigned: pd.projectManager?.map((pm: any) => Number(pm.id)) || [],
        profileImage: pd.projectImage && pd.projectImage !== 'erp.png' ? pd.projectImage : "",
        priority: pd.priority || ""
      });
    }
  }, [projectDetail, isEditMode, customers]);

  useEffect(() => {
    if (projectSuccess && createdProject) {
      setShowSuccessDialog(true);
      // We don't reset project status here yet, let the dialog handle it or do it on close
    }
  }, [projectSuccess, createdProject]);

  const handleCloseDialog = () => {
    setShowSuccessDialog(false);
    setFormData(initialFormState);
    setImageFile(null);
    dispatch(resetProjectStatus());
  };

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    setTempImageSrc(URL.createObjectURL(file));
    setIsCropperOpen(true);
  };

  const handleCropComplete = (croppedBlob: Blob) => {
    const croppedFile = new File([croppedBlob], 'project-image.png', { type: 'image/png' });
    setImageFile(croppedFile);
    setFormData(prev => ({ ...prev, profileImage: URL.createObjectURL(croppedBlob) }));
    setIsCropperOpen(false);
  };

  const pmVisibleBudget = Number(formData.totalBudget || 0) * (Number(formData.visibilityPercent || 0) / 100);
  const hiddenBudget = Number(formData.totalBudget || 0) - pmVisibleBudget;

  const handleClientChange = (val: string) => {
    if (val === '') {
      setFormData({ ...formData, clientName: '', clientContactPerson: '', clientEmail: '' });
    } else {
      const customer = customers.find(c => c.orgName === val);
      if (customer) {
        const primaryContact = customer.contacts.find(c => c.isPrimary) || customer.contacts[0];
        setFormData({
          ...formData,
          clientName: customer.orgName,
          clientContactPerson: primaryContact?.name || '',
          clientEmail: primaryContact?.email || ''
        });
      } else {
        setFormData({ ...formData, clientName: val, clientContactPerson: '', clientEmail: '' });
      }
    }
  };

  const handleCustomerSuccess = (customerResponse: any) => {
    // Based on the user's provided response structure
    const newCustomer = customerResponse.response.data;
    const primaryContact = newCustomer.contacts?.find((c: any) => c.isPrimary) || newCustomer.contacts?.[0];

    // Refresh the customer list so the new customer appears in selectors
    dispatch(fetchCustomerList({ page: 1, limit: 100 }));

    setFormData({
      ...formData,
      clientName: newCustomer.orgName,
      clientContactPerson: primaryContact?.name || '',
      clientEmail: primaryContact?.email || ''
    });

    setShowCustomerDialog(false);
    setCustomerCreateError(null);
  };

  const handleInitializeProject = async () => {
    // Validation
    const isMissingTitle = !formData.projectName.trim();
    const isMissingStart = !formData.startDate;
    const isMissingEnd = !formData.endDate;
    const isMissingRegion = !formData.location;
    const isMissingCurrency = !formData.currency;
    const isMissingClient = !formData.clientName;

    if (isMissingTitle || isMissingStart || isMissingEnd || isMissingRegion || isMissingCurrency || isMissingClient) {
      setShowValidationErrors(true);
      return;
    }

    setShowValidationErrors(false);
    const selectedCurrency = currencies.find(c => c.currencyCode === formData.currency);
    const selectedCustomer = customers.find(c => c.orgName === formData.clientName);

    // Dummy mapping for managers to IDs since we don't have an employee list in store yet
    const projectData = {
      projectTitle: formData.projectName,
      projectImage: imageFile ? imageFile.name : "",
      projectShortWord: formData.shortCode,
      industryType: formData.projectType,
      priority: formData.priority,
      address: formData.siteAddress,
      projectDescription: formData.projectDescription,
      companyId: formData.location,
      currencyId: Number(selectedCurrency?.id || 0),
      teamId: formData.microsoftTeamId,
      customerId: Number(selectedCustomer?.id || 0),
      contractAmount: Number(formData.totalBudget || 0),
      indianBudget: Number(formData.totalBudgetIndia || 0),
      visibilityPercentage: Number(formData.visibilityPercent || 0),
      visibileAmount: pmVisibleBudget,
      projectManager: formData.pmAssigned.map(id => ({ id })),
      startDate: formData.startDate ? new Date(formData.startDate).toISOString() : "",
      endDate: formData.endDate ? new Date(formData.endDate).toISOString() : ""
    };

    const submitData = new FormData();
    submitData.append("data", JSON.stringify(projectData));
    if (imageFile) {
      submitData.append("projectImage", imageFile);
    }

    try {
      if (isEditMode && editId) {
        await dispatch(updateProject({ projectId: editId, payload: submitData })).unwrap();
        toast.success("Project updated successfully");
        navigate(-1);
      } else {
        await dispatch(createProject(submitData)).unwrap();
      }
    } catch (err: any) {
      toast.error(err || "Failed to create project");
    }
  };

  const formatMoney = (amount: number, code?: string) => {
    return formatCurrency(amount, code || formData.currency || 'USD');
  };

  const calculateDuration = () => {
    if (!formData.startDate || !formData.endDate) return 'TBD';
    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    if (end <= start) return 'Invalid Range';
    const diffDays = Math.ceil(Math.abs(end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return `${Math.floor(diffDays / 30)} Months (${diffDays} Days)`;
  };

  const getNextDay = (dateStr: string) => {
    if (!dateStr) return undefined;
    const date = new Date(dateStr);
    date.setDate(date.getDate() + 1);
    return date.toISOString().split('T')[0];
  };

  const getPreviousDay = (dateStr: string) => {
    if (!dateStr) return undefined;
    const date = new Date(dateStr);
    date.setDate(date.getDate() - 1);
    return date.toISOString().split('T')[0];
  };

  return (
    <div className="space-y-6 pb-6">
      {/* SECTION 1: REGIONAL SETTINGS */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">{isEditMode ? 'Edit Project' : 'Project Creation Form'}</h1>
        <p className="text-slate-500 mt-2">
          {isEditMode ? (
            <>
              Updating <span className="text-slate-900 font-semibold">{(projectDetail as any)?.projectTitle || formData.projectName}</span> configuration and financial parameters.
            </>
          ) : (
            'Executive control panel for project initiation and financial governance.'
          )}
        </p>
      </div>
      <Card>
        <CardHeader title="Regional Settings" icon={Globe} />
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <Label required>Operating Region</Label>
            <Select
              options={[
                { label: 'Select region...', value: '' },
                ...companies.map(c => ({ label: c.name, value: c.id.toString() }))
              ]}
              className={showValidationErrors && !formData.location ? "border-red-500 ring-0.5 ring-red-500 bg-red-50/10" : ""}
              value={formData.location}
              onChange={(val) => {
                const comp = companies.find(c => c.id.toString() === val);
                setFormData(p => ({ ...p, location: val, currency: comp?.currencyType || p.currency }));
              }}
            />
            {showValidationErrors && !formData.location && (
              <p className="text-[11px] text-red-500 mt-1.5">Please select an operating region</p>
            )}
          </div>
          <div>
            <Label required>Currency</Label>
            <Select
              options={[
                { label: 'Select currency...', value: '' },
                ...currencies.map(c => ({ label: `${c.currencyName} (${c.currencyCode})`, value: c.currencyCode }))
              ]}
              className={showValidationErrors && !formData.currency ? "border-red-500 ring-0.5 ring-red-500 bg-red-50/10" : ""}
              value={formData.currency}
              onChange={(val) => setFormData(p => ({ ...p, currency: val }))}
            />
            {showValidationErrors && !formData.currency && (
              <p className="text-[11px] text-red-500 mt-1.5">Please select a currency</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* SECTION 2: CLIENT INFORMATION */}
      <Card>
        <CardHeader title="Client Information" icon={Building2} />
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <Label required>Client Organization</Label>
              <Select
                key={`client-org-select-${selectKey}`}
                showSearch={true}
                searchPlaceholder="Search client..."
                options={[
                  { label: 'Select Client...', value: '' },
                  ...customers.map(c => ({ label: c.orgName, value: c.orgName })),
                  { label: '+ Add New Customer', value: '__NEW__' }
                ]}
                className={showValidationErrors && !formData.clientName ? "border-red-500 ring-0.5 ring-red-500 bg-red-50/10" : ""}
                value={formData.clientName}
                onChange={(val) => {
                  if (val === '__NEW__') {
                    setShowCustomerDialog(true);
                    setSelectKey(prev => prev + 1);
                  } else {
                    handleClientChange(val);
                  }
                }}
              />
              {showValidationErrors && !formData.clientName && (
                <p className="text-[11px] text-red-500 mt-1.5 flex items-center gap-1">
                  Please select an existing client or create a new one
                </p>
              )}
              {customerCreateError && (
                <p className="text-[11px] text-red-500 mt-1.5 flex items-center gap-1 italic">
                  Failed to create new customer: {customerCreateError}
                </p>
              )}
            </div>
          </div>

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
                <Label required>Project Title</Label>
                <InputGroup>
                  <InputGroupAddon><Search className="w-4 h-4 text-slate-400" /></InputGroupAddon>
                  <InputGroupInput
                    placeholder="Formal name of the project"
                    className={showValidationErrors && !formData.projectName.trim() ? "border-red-500 ring-1 ring-red-500 bg-red-50/10" : ""}
                    value={formData.projectName}
                    onChange={(e) => setFormData({ ...formData, projectName: e.target.value })}
                  />
                </InputGroup>
                {showValidationErrors && !formData.projectName.trim() && (
                  <p className="text-[11px] text-red-500 mt-1.5 flex items-center gap-1">
                    Please provide a formal title for this project
                  </p>
                )}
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
                  <Select
                    showSearch={true}
                    searchPlaceholder="Search or add industry type..."
                    placeholder="Select industry..."
                    options={industryTypes}
                    value={formData.projectType || ''}
                    onAddCustom={(newType) => {
                      setFormData(p => ({ ...p, projectType: newType }));
                    }}
                    onChange={(val) => setFormData({ ...formData, projectType: val })}
                  />
                </div>
                <div>
                  <Label>Internal Priority</Label>
                  <Select
                    options={['Low', 'Medium', 'High']}
                    value={formData.priority}
                    onChange={(val) => setFormData({ ...formData, priority: val })}
                  />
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
                  <InputGroupAddon><span className="text-slate-500 text-sm font-bold">{getCurrencySymbol(formData.currency)}</span></InputGroupAddon>
                  <InputGroupInput
                    type="number"
                    className="font-bold border-slate-200"
                    placeholder="0.00"
                    value={formData.totalBudget}
                    onChange={(e) => setFormData({ ...formData, totalBudget: e.target.value === '' ? '' : Number(e.target.value) })}
                  />
                </InputGroup>
                <p className="text-xs text-slate-600 mt-2 font-medium">
                  {formData.currency && currencies.find(c => c.currencyCode === formData.currency) ? (
                    (() => {
                      const selectedRate = Number(currencies.find(c => c.currencyCode === formData.currency)?.conversionRate || 1);
                      const inrEquivalent = Number(formData.totalBudget || 0) * selectedRate;
                      return `Equivalent to: ${formatCurrency(inrEquivalent, 'INR')}`;
                    })()
                  ) : (
                    `Equivalent to: ${formatCurrency(Number(formData.totalBudget || 0), 'INR')}`
                  )}
                </p>
              </div>

              <div>
                <Label>Total Approved Project Budget for India (INR)</Label>
                <InputGroup>
                  <InputGroupAddon><span className="text-slate-500 text-sm font-bold">{getCurrencySymbol('INR')}</span></InputGroupAddon>
                  <InputGroupInput
                    type="number"
                    className="font-bold border-slate-200"
                    placeholder="0.00"
                    value={formData.totalBudgetIndia}
                    onChange={(e) => setFormData({ ...formData, totalBudgetIndia: e.target.value === '' ? '' : Number(e.target.value) })}
                  />
                </InputGroup>
                <p className="text-xs text-slate-600 mt-2 font-medium">
                  {formData.currency && currencies.find(c => c.currencyCode === formData.currency) ? (
                    (() => {
                      const selectedRate = Number(currencies.find(c => c.currencyCode === formData.currency)?.conversionRate || 1);
                      const selectedEquivalent = Number(formData.totalBudgetIndia || 0) / selectedRate;
                      return `Equivalent to: ${formatCurrency(selectedEquivalent, formData.currency)}`;
                    })()
                  ) : (
                    `Equivalent to: ${formatMoney(Number(formData.totalBudgetIndia || 0))}`
                  )}
                </p>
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
                    placeholder='100'
                    className="w-full pl-3 pr-8 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-500 text-sm transition-all"
                    value={formData.visibilityPercent}
                    onChange={(e) => {
                      if (e.target.value === '') {
                        setFormData({ ...formData, visibilityPercent: '' });
                        return;
                      }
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
              {Number(formData.visibilityPercent || 0) < 100 ? <Badge variant="default"> Restricted</Badge> : <Badge>Full View</Badge>}
            </div>

            <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
              <div className="flex items-center gap-6 mb-8">
                <EyeOff className="w-5 h-5 text-slate-400" />
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={Number(formData.visibilityPercent || 0)}
                  onChange={(e) => setFormData({ ...formData, visibilityPercent: Number(e.target.value) })}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-slate-600"
                />
                <Eye className="w-5 h-5 text-slate-600" />
                <span className="font-bold text-xl w-16 text-right">{Number(formData.visibilityPercent || 0)}%</span>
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
          <CardHeader title="Ownership & Integration" icon={Users} />
          <CardContent className="space-y-6">
            <div>
              <Label>Project Management Team</Label>
              <Select
                key={`pm-select-${formData.pmAssigned.length}`}
                showSearch={true}
                searchPlaceholder="Search managers..."
                placeholder="Add Manager..."
                options={managers
                  .filter(m => !formData.pmAssigned.includes(Number(m.id)))
                  .map(m => ({ label: m.name, value: m.id }))
                }
                value={''}
                onChange={(val) => {
                  if (val) {
                    setFormData(p => ({ ...p, pmAssigned: [...p.pmAssigned, Number(val)] }));
                  }
                }}
              />
              <div className="flex flex-wrap gap-2 mt-3">
                {formData.pmAssigned.map((pmId: number) => {
                  const pm = managers.find(m => Number(m.id) === pmId);
                  if (!pm) return null;
                  return (
                    <div key={pmId} className="flex items-center gap-1.5 bg-slate-100 px-2 py-1 rounded-md border border-slate-200">
                      <span className="text-xs font-medium text-slate-700">{pm.name}</span>
                      <button
                        type="button"
                        onClick={() => setFormData(p => ({ ...p, pmAssigned: p.pmAssigned.filter(item => item !== pmId) }))}
                        className="text-slate-400 hover:text-red-500 transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100">
              <Label>Microsoft Team</Label>
              <Select
                options={microsoftTeams.map(team => ({ label: team.displayName, value: team.id }))}
                value={formData.microsoftTeamId}
                placeholder="Select team..."
                onChange={(val) => setFormData(p => ({ ...p, microsoftTeamId: val }))}
              />
              <p className="text-[10px] text-slate-400 mt-2 flex items-center gap-1">
                <Globe className="w-3 h-3" /> Connect this project to a specific MS Teams workspace.
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader title="Timeline" icon={Clock} />
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label required>Start Date</Label>
                <Input
                  type="date"
                  className={showValidationErrors && !formData.startDate ? "border-red-500 ring-1 ring-red-500 bg-red-50/10" : ""}
                  value={formData.startDate}
                  max={getPreviousDay(formData.endDate)}
                  onChange={(e) => {
                    const newStart = e.target.value;
                    setFormData(prev => ({
                      ...prev,
                      startDate: newStart,
                      // Clear end date if it's now before or same as start date
                      endDate: (newStart && prev.endDate && prev.endDate <= newStart) ? '' : prev.endDate
                    }));
                  }}
                />
                {showValidationErrors && !formData.startDate && (
                  <p className="text-[11px] text-red-500 mt-1.5">Required</p>
                )}
              </div>
              <div>
                <Label required>Projected End</Label>
                <Input
                  type="date"
                  className={showValidationErrors && !formData.endDate ? "border-red-500 ring-1 ring-red-500 bg-red-50/10" : ""}
                  value={formData.endDate}
                  min={getNextDay(formData.startDate)}
                  onChange={(e) => {
                    const newEnd = e.target.value;
                    setFormData(prev => ({
                      ...prev,
                      endDate: newEnd,
                      // Clear start date if it's now after or same as end date
                      startDate: (newEnd && prev.startDate && prev.startDate >= newEnd) ? '' : prev.startDate
                    }));
                  }}
                />
                {showValidationErrors && !formData.endDate && (
                  <p className="text-[11px] text-red-500 mt-1.5">Required</p>
                )}
              </div>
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
        <button
          type="button"
          onClick={() => {
            setFormData(initialFormState);
            setImageFile(null);
            setShowValidationErrors(false);
            navigate(-1);
          }}
          className="px-8 py-2.5 rounded-lg text-slate-600 hover:bg-slate-100 font-semibold transition-all"
        >
          Cancel
        </button>
        <button
          onClick={handleInitializeProject}
          disabled={projectLoading.list}
          className="px-8 py-2.5 rounded-lg bg-slate-900 text-white shadow-lg hover:bg-slate-700 font-semibold flex items-center gap-2 transition-all disabled:opacity-50"
        >
          {projectLoading.list ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
          {isEditMode ? 'Update Project' : 'Initialize Project'}
        </button>
      </div>

      {showSuccessDialog && createdProject && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-[2px] animate-in fade-in duration-300">
          <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl animate-in zoom-in-95 duration-300 relative border-0 overflow-hidden">
            <button
              onClick={handleCloseDialog}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 transition-colors bg-slate-100/50 p-1.5 rounded-full z-10"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="p-8 text-center max-w-full">
              <h2 className="text-2xl font-bold text-slate-900 mb-2">
                Project Created!
              </h2>

              <p className="text-slate-500 mb-8 italic">
                "{createdProject.projectTitle}" has been successfully initialized.
              </p>

              <div className="bg-slate-50 rounded-xl p-6 text-left mb-8 space-y-4 border border-slate-100 w-full">

                {/* Name */}
                <div className="flex items-start justify-between border-b border-slate-100 pb-3 gap-4">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 shrink-0">
                    Name
                  </span>
                  <span className="text-sm font-bold text-slate-900 text-right break-words max-w-[70%]">
                    {createdProject.projectTitle}
                  </span>
                </div>

                {/* Code */}
                {createdProject.projectShortWord && (
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 gap-4">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 shrink-0">
                      Code
                    </span>
                    <span className="text-xs font-mono bg-slate-200/60 px-2 py-0.5 rounded text-slate-700 shrink-0">
                      {createdProject.projectShortWord}
                    </span>
                  </div>
                )}

                {/* Region */}
                <div className="flex items-start justify-between border-b border-slate-100 pb-3 gap-4">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 shrink-0">
                    Region
                  </span>
                  <span className="text-sm font-semibold text-slate-800 text-right break-words max-w-[70%]">
                    {companies.find(c => c.id === createdProject.companyId)?.name || createdProject.companyId}
                  </span>
                </div>

                {/* Client */}
                <div className="flex items-start justify-between gap-4">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 shrink-0">
                    Client
                  </span>
                  <span className="text-sm font-semibold text-slate-800 text-right break-words max-w-[70%] leading-relaxed">
                    {customers.find(c => c.id === createdProject.customerId)?.orgName || createdProject.customerId}
                  </span>
                </div>

              </div>

              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => {
                    handleCloseDialog();
                    navigate(-1);
                  }}
                  className="px-4 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold text-sm hover:bg-slate-50 transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                  Back
                </button>

                <button
                  onClick={() => {
                    const id = createdProject.id;
                    handleCloseDialog();
                    navigate(`/project/${id}`);
                  }}
                  className="px-4 py-3 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition-all shadow-lg shadow-slate-200 active:scale-95 flex items-center justify-center gap-2"
                >
                  Details
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <LogoCropperModal
        isOpen={isCropperOpen}
        onClose={() => setIsCropperOpen(false)}
        imageSrc={tempImageSrc}
        onCrop={handleCropComplete}
        shape="square"
      />

      <Dialog open={showCustomerDialog} onOpenChange={setShowCustomerDialog}>
        <DialogContent
          showCloseButton={false}
          className="max-w-[95vw] sm:max-w-[90vw] md:max-w-7xl h-[92vh] rounded-2xl p-0 border-none shadow-2xl transition-all duration-150 will-change-transform overflow-hidden flex flex-col bg-white"
        >
          <div className="z-50 border-b border-slate-100 px-10 py-6 flex items-start justify-between gap-4 bg-white shrink-0">
            <div className="flex flex-col gap-1">
              <DialogTitle className="text-2xl font-black text-slate-900 tracking-tight">Create New Customer</DialogTitle>
              <DialogDescription className="text-slate-500 text-sm">
                Provide organization and contact details to register this customer in the system.
              </DialogDescription>
            </div>
            <DialogClose className="rounded-lg p-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors shrink-0 mt-0.5">
              <X className="h-5 w-5" />
              <span className="sr-only">Close</span>
            </DialogClose>
          </div>
          <div className="px-10 py-8 flex-1 overflow-y-auto custom-scrollbar">
            <CustomerCreationForm
              onSuccess={handleCustomerSuccess}
              onCancel={() => setShowCustomerDialog(false)}
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
