import { getProfile } from './actions';
import ProfileForm from './ProfileForm';

export default async function ProfilePage() {
    const profile = await getProfile();

    return (
        <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-6">
            <h1 className="text-2xl font-bold text-slate-900">My Profile 👤</h1>
            <p className="text-slate-500">Manage your professional details and resume.</p>

            <ProfileForm profile={profile} />
        </div>
    );
}
