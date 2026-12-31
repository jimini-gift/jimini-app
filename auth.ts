import NextAuth from 'next-auth';
import Google from 'next-auth/providers/google';

/* Only listed emails can create gifts. Anyone with a gift's link can open it. */
const allowed = () => (process.env.ALLOWED_EMAILS ?? '').split(',').map((e) => e.trim().toLowerCase()).filter(Boolean);

export const { handlers, auth, signIn, signOut } = NextAuth({
    providers: [Google],
    callbacks: {
        signIn: ({ profile }) => profile?.email_verified === true && allowed().includes((profile.email ?? '').toLowerCase()),
    },
});

export async function giver(): Promise<string | null> {
    const session = await auth();
    const email = session?.user?.email?.toLowerCase();
    return email && allowed().includes(email) ? email : null;
}
