/**
 * Who you are inside a role's portal, when that isn't the signed-in account itself. The demo has one login (Atul Kumar,
 * the Training Partner admin) that can continue as every role — but the Facilitator portal is a trainer's own space
 * (their projects, KYC, bank, agreement), so there the header, user menu and My Profile show that trainer instead.
 * Returns the profile fields to show over the account, or null (the account as it is).
 */
import { trainerMe } from './trainerApi';

const phoneOf = (m) => (m ? `+91 ${m.replace(/(\d{5})(\d+)/, '$1 $2')}` : undefined);

export function personaFor(role) {
  if (role === 'facilitator') {
    const t = trainerMe();
    if (!t) return null;
    return {
      name: t.name,
      email: t.email,
      phone: phoneOf(t.mobile),
      avatar: t.photo,
      location: [t.address?.city, t.address?.state].filter(Boolean).join(', '),
      designation: 'Trainer', // the role badge already says "Facilitator"
      department: 'Facilitator Network',
      employeeId: undefined,
      bio: t.industries?.length ? `Facilitator with ${t.experience ?? 0} years’ experience across ${t.industries.join(', ')}.` : undefined,
    };
  }
  return null;
}
