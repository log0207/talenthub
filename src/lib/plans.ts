// Plan limits configuration
export const PLAN_LIMITS = {
    // Seeker plans
    seeker: {
        Free: {
            applications_per_month: 1,
            hr_contacts: 0,
            profile_visibility: 'basic',
            features: ['1 job application/month', 'Basic profile', 'Job alerts'],
        },
        Starter: {
            applications_per_month: 5,
            hr_contacts: 0,
            profile_visibility: 'enhanced',
            features: ['5 job applications/month', 'Enhanced profile', 'Email support'],
        },
        Pro: {
            applications_per_month: 15,
            hr_contacts: 5,
            profile_visibility: 'priority',
            features: ['15 job applications/month', '5 direct HR contacts', 'Resume builder', 'Priority review'],
        },
        Premium: {
            applications_per_month: -1, // unlimited
            hr_contacts: 15,
            profile_visibility: 'verified',
            features: ['Unlimited applications', '15 HR contacts', '1-on-1 career coaching', 'Verified badge'],
        },
    },
    // Recruiter plans
    recruiter: {
        Free: {
            job_postings: 1,
            candidate_views_per_month: 10,
            direct_contacts: 0,
            features: ['1 job posting', '10 candidate views/month', 'Basic search'],
        },
        Basic: {
            job_postings: 5,
            candidate_views_per_month: 50,
            direct_contacts: 10,
            features: ['5 job postings', '50 candidate views', '10 direct contacts', 'Basic filters'],
        },
        Business: {
            job_postings: 20,
            candidate_views_per_month: 200,
            direct_contacts: 50,
            features: ['20 job postings', '200 candidate views', '50 direct contacts', 'Advanced filters', 'ATS integration'],
        },
        Enterprise: {
            job_postings: -1, // unlimited
            candidate_views_per_month: -1, // unlimited
            direct_contacts: -1, // unlimited
            features: ['Unlimited postings', 'Unlimited views', 'Unlimited contacts', 'Dedicated manager', 'API access'],
        },
    },
};

export const PLAN_PRICES = {
    seeker: {
        Free: 0,
        Starter: 299,
        Pro: 799,
        Premium: 1499,
    },
    recruiter: {
        Free: 0,
        Basic: 1999,
        Business: 4999,
        Enterprise: 9999,
    },
};

export function getPlanLimits(role: string, plan: string) {
    const roleKey = role === 'candidate' ? 'seeker' : 'recruiter';
    // Use type assertion to avoid implicit any error
    const limits = PLAN_LIMITS[roleKey as keyof typeof PLAN_LIMITS];
    // Check if the plan is valid, otherwise default to Free
    return limits[plan as keyof typeof limits] || limits['Free'];
}

export function getNextPlan(role: string, currentPlan: string) {
    const roleKey = role === 'candidate' ? 'seeker' : 'recruiter';
    const plans = roleKey === 'seeker'
        ? ['Free', 'Starter', 'Pro', 'Premium']
        : ['Free', 'Basic', 'Business', 'Enterprise'];
    const currentIndex = plans.indexOf(currentPlan);
    return currentIndex < plans.length - 1 ? plans[currentIndex + 1] : null;
}
