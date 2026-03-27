export interface Link {
    label: string;
    url: string;
}

export interface ScopeUpdate {
    id: string;
    date: string;
    text: string;
    author: string;
}

export interface AssignedSheet {
    id: string;
    name: string;
    price: number;
    status: string;
}

export interface Scope {
    id: string;
    name: string;
    status: string;
    totalHours: string;
    assignedHours: string;
    priority: "Low" | "Medium" | "High";
    color: string;
    startDate: string;
    type: string;
    description: string;
    links?: Link[];
    updates?: ScopeUpdate[];
    assignedSheets?: AssignedSheet[];
}

export interface Project {
    id: number;
    projectName: string;
    category?: string;
    description?: string;
    startDate?: string;
    dueDate: string;
    projectManager?: string;
    clientName?: string;
    location?: string;
    assigneeStrength?: number;
    members: string[];
    scopes: Scope[];
}

export const projectData: Project[] = [
    {
        id: 1,
        projectName: "Next DC M3S4",
        members: ["JD", "AS", "MK"],
        dueDate: "Feb 12, 2026",
        scopes: [
            {
                id: "s1",
                name: "Electrical Load Analysis",
                status: "Urgent",
                totalHours: "12.5",
                assignedHours: "20.0",
                priority: "High",
                color: "#404040",
                startDate: "Jan 15, 2026",
                type: "Analysis",
                description: "Conduct a comprehensive electrical load analysis for the new server room expansion...",
                links: [{ label: "Technical Specs", url: "#" }, { label: "Load Calc Spreadsheet", url: "#" }],
                updates: [
                    { id: "u1", date: "2026-02-10", text: "Initial load calculations completed for Sector A.", author: "JD" },
                    { id: "u2", date: "2026-02-12", text: "UPS sizing verified with vendor specifications.", author: "AS" }
                ]
            },
            { id: "s2", name: "Cable Tray Routing", status: "In Progress", totalHours: "08.2", assignedHours: "15.0", priority: "Medium", color: "#a3a3a3", startDate: "Jan 20, 2026", type: "Design", description: "Develop a coordinated cable tray routing plan...", links: [{ label: "Tray Layout DWG", url: "#" }] },
            { id: "s100", name: "Legacy System Review", status: "Reassigned", totalHours: "00.0", assignedHours: "10.0", priority: "Low", color: "#ef4444", startDate: "Feb 15, 2026", type: "Review", description: "Review of legacy systems...", links: [] }

        ]
    },
    {
        id: 2,
        projectName: "High Street Preston",
        category: "Construction",
        description: "This comprehensive large-scale infrastructure development initiative represents a multi-phase construction lifecycle...",
        startDate: "Jan 10, 2024",
        dueDate: "Oct 15, 2025",
        projectManager: "Akhil Kunjumon",
        clientName: "Preston City Developments",
        location: "High Street, Preston, UK",
        assigneeStrength: 7,
        members: ["JD", "RL"],
        scopes: [
            {
                id: "s3",
                name: "Inground Services modeling and plan",
                status: "To Do",
                totalHours: "00.0",
                assignedHours: "50.0",
                priority: "High",
                color: "#737373",
                startDate: "2024-01-15",
                type: "Model",
                description: "Comprehensive LOD 400 BIM modelling of the complete basement substructure, developed with a high level of geometric accuracy and constructability intent..."
            },
            {
                id: "s4",
                name: "Construction Tracker",
                status: "In Progress",
                totalHours: "45.0",
                assignedHours: "80.0",
                priority: "Medium",
                color: "#525252",
                startDate: "2024-02-01",
                type: "Sheet",
                description: "Comprehensive LOD 400 BIM modelling of the complete basement substructure...",
                links: [
                    { label: "Site Plan DWG", url: "#" },
                    { label: "Construction Schedule", url: "#" }
                ],
                assignedSheets: [
                    { id: "sh1", name: "Ground Floor Tracker - Zone A", price: 3500, status: "In Progress" },
                    { id: "sh2", name: "Level 1 Tracker - Zone B", price: 3200, status: "Not Started" },
                    { id: "sh3", name: "Level 2 Tracker - Zone C", price: 2800, status: "Not Started" },
                ]
            },
            {
                id: "s11",
                name: "Early validation",
                status: "On Hold",
                totalHours: "90.0",
                assignedHours: "40.0",
                priority: "High",
                color: "#737373",
                startDate: "2024-01-20",
                type: "Model",
                description: "Comprehensive LOD 400 BIM modelling of the complete basement substructure..."
            },
            {
                id: "s12",
                name: "Temporary Works",
                status: "Completed",
                totalHours: "30.0",
                assignedHours: "30.0",
                priority: "Low",
                color: "#525252",
                startDate: "2024-01-05",
                type: "Sheet",
                description: "Comprehensive LOD 400 BIM modelling of the complete basement substructure...",
                assignedSheets: [
                    { id: "sh4", name: "Temporary Propping Plan", price: 4000, status: "Completed" },
                    { id: "sh5", name: "Shoring Layout Details", price: 3500, status: "Completed" },
                ]
            },
            {
                id: "s13",
                name: "Bulk Excavation Level Modelling",
                status: "Optional",
                totalHours: "00.0",
                assignedHours: "60.0",
                priority: "Low",
                color: "#737373",
                startDate: "2024-03-15",
                type: "Model",
                description: "Comprehensive LOD 400 BIM modelling of the complete basement substructure..."
            },
            {
                id: "s14",
                name: "Concrete profile plans & Modelling",
                status: "Optional",
                totalHours: "00.0",
                assignedHours: "25.5",
                priority: "Medium",
                color: "#525252",
                startDate: "2024-04-01",
                type: "Model",
                description: "Comprehensive LOD 400 BIM modelling of the complete basement substructure..."
            },
            {
                id: "s15",
                name: "Partition plans and modelling",
                status: "Optional",
                totalHours: "00.0",
                assignedHours: "15.0",
                priority: "Medium",
                color: "#737373",
                startDate: "2024-05-10",
                type: "Sheet",
                description: "Comprehensive LOD 400 BIM modelling of the complete basement substructure...",
                assignedSheets: [
                    { id: "sh6", name: "Partition Plan - Level 1", price: 2500, status: "Not Started" },
                    { id: "sh7", name: "Partition Plan - Level 2", price: 2500, status: "Not Started" },
                ]
            },
            {
                id: "s16",
                name: "Reflected Ceiling plans and modelling",
                status: "Optional",
                totalHours: "00.0",
                assignedHours: "45.0",
                priority: "Medium",
                color: "#525252",
                startDate: "2024-06-01",
                type: "Sheet",
                description: "Comprehensive LOD 400 BIM modelling of the complete basement substructure...",
                assignedSheets: [
                    { id: "sh8", name: "RCP - Ground Floor", price: 3800, status: "Not Started" },
                    { id: "sh9", name: "RCP - Level 1", price: 3800, status: "Not Started" },
                    { id: "sh10", name: "RCP - Level 2", price: 3200, status: "Not Started" },
                    { id: "sh11", name: "RCP - Level 3", price: 3200, status: "Not Started" },
                ]
            }
        ]
    },
    {
        id: 3,
        projectName: "District Living",
        members: ["AS", "MK", "RL"],
        dueDate: "Mar 05, 2026",
        scopes: [
            { id: "s5", name: "Plumbing Layout", status: "In Progress", totalHours: "22.4", assignedHours: "30.0", priority: "Medium", color: "#737373", startDate: "Feb 05, 2026", type: "Layout", description: "Design the complete hydraulic layout...", links: [{ label: "Hydraulic Model", url: "#" }] },
            { id: "s6", name: "Fire Protection", status: "Urgent", totalHours: "15.8", assignedHours: "20.0", priority: "High", color: "#404040", startDate: "Feb 10, 2026", type: "Design", description: "Finalize the fire sprinkler system design...", links: [{ label: "Fire Safety Report", url: "#" }] }
        ]
    },
    {
        id: 4,
        projectName: "Wynn Rak",
        members: ["JD", "MK"],
        dueDate: "Mar 12, 2026",
        scopes: [
            { id: "s7", name: "Interior Lighting", status: "Completed", totalHours: "38.5", assignedHours: "40.0", priority: "Medium", color: "#a3a3a3", startDate: "Jan 10, 2026", type: "Design", description: "Develop a sophisticated interior lighting design package...", links: [{ label: "Lighting Fixtures", url: "#" }] },
            { id: "s8", name: "HVAC Design", status: "In Progress", totalHours: "12.2", assignedHours: "25.0", priority: "High", color: "#737373", startDate: "Feb 12, 2026", type: "Design", description: "Engineer the HVAC distribution system...", links: [{ label: "HVAC Calculations", url: "#" }] }
        ]
    },
    {
        id: 5,
        projectName: "RUH062",
        members: ["AS", "RL"],
        dueDate: "Mar 18, 2026",
        scopes: [
            { id: "s9", name: "Façade Engineering", status: "Overdue", totalHours: "08.5", assignedHours: "12.0", priority: "High", color: "#737373", startDate: "Feb 08, 2026", type: "Engineering", description: "Perform structural analysis...", links: [{ label: "Façade Detail DWG", url: "#" }] },
            { id: "s10", name: "Acoustic Analysis", status: "Upcoming", totalHours: "00.0", assignedHours: "10.0", priority: "Low", color: "#525252", startDate: "Mar 01, 2026", type: "Analysis", description: "Conduct acoustic simulations...", links: [{ label: "Acoustic Report", url: "#" }] }
        ]
    }
];
