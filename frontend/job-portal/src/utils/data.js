import{
    Search,
    Users,
    FileText,
    MessageSquare,
    BarChart3,
    Shield,
    Clock,
    Award,
    Briefcase,
    Building2,
    LayoutDashboard,
    Plus,
} from "lucide-react";

export const jobSeekerFeatures = [
    {
        icon: Search,
        title: "Search for Jobs",
        description: "Easily search for jobs that match your skills and preferences.",
    },
    {
        icon: FileText,
        title: "Resume Builder",
        description: "Create a professional resume in minutes.",
    },
    {
        icon: MessageSquare,
        title: "Application Tracking",
        description: "Track and manage your job applications in one place.",
    },
    {
        icon: Award,
        title: "Skill Assessments",
        description: "Take skill assessments to showcase your abilities to potential employers.",
    },
]

export const employerFeatures = [
    {
        icon: Users,
        title: "Access to Talent",
        description: "Find and connect with qualified candidates for your job openings.",
    },
    {
        icon: Shield,
        title: "Verified Candidates",
        description: "Access a pool of verified and qualified candidates.",
    },
    {
        icon: Clock,
        title: "Quick Hiring",
        description: "Find and hire qualified candidates quickly and efficiently.",
    },
    {
        icon: BarChart3,
        title: "Analytics and Insights",
        description: "Gain insights into your hiring process and make data-driven decisions.",
    },
];


export const NAVIGATION_MENU = [
    { id: "employer-dashboard", name: "Employer Dashboard", icon: LayoutDashboard },
    { id: "post-job", name: "Post a Job", icon: Plus },
    { id: "manage-jobs", name: "Manage Jobs", icon: Briefcase },
    { id: "company-profile", name: "Company Profile", icon: Building2 },
];

export const CATEGORIES = [
    { label: "Software Development", value: "software-development" },
    { label: "Human Resources", value: "HR" },
    { label: "Design", value: "design" },
    { label: "Technology", value: "technology" },
    { label: "Marketing", value: "marketing" },
    { label: "Sales", value: "sales" },
    { label: "Finance", value: "finance" },
];

export const JOB_TYPES = [
    { label: "Remote", value: "remote" },
    { label: "Contract", value: "contract" },
    { label: "Full-time", value: "full-time" },
    { label: "Part-time", value: "part-time" },
    { label: "Internship", value: "internship" },
];


export const SALARY_RANGES = [
    { label: "Under $50,000", value: "under-50k" },
    { label: "$50,000 - $100,000", value: "50k-100k" },
    { label: "$100,000 - $150,000", value: "100k-150k" },
    { label: "$150,000+", value: "over-150k" },
];