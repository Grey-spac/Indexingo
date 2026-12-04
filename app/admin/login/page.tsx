import type { Metadata } from "next";
import Link from "next/link";
import "./login.css";
export const metadata:Metadata={title:"Admin Login | Indexingo",robots:{index:false,follow:false}};
export default function AdminLoginPage(){return <main className="admin-login-page"><section className="admin-login-card"><span>INDEXINGO · SECURE ACCESS</span><h1>Administrator <em>Login</em></h1><p>Use the email address and password of an existing, authorized Indexingo administrator account. Admin access is restricted by the server-side email allowlist.</p><Link href="/account?next=%2Fadmin" className="admin-login-button">Continue to secure sign in →</Link><Link href="/admin" className="admin-login-back">← Back to admin dashboard</Link><small>There is no shared default admin password. If your account is not authorized, ask the site owner to configure INDEXINGO_ADMIN_EMAILS in Vercel.</small></section></main>}
