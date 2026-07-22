// src/pages/admin/users.js
import AdminLayout from '../../components/AdminLayout'
import AdminUserList from '../../components/AdminUserList'
import { Users } from 'lucide-react'

export default function AdminUsersPage() {
  return (
    <AdminLayout title="Client Directory">
      <div className="admin-page-wrapper">
        <header className="admin-header">
          <div className="title-block">
            <Users size={24} color="#36baad" />
            <h1>Client Directory</h1>
          </div>
          <p>Global overview of all registered clients, wallet balances, and system transactions.</p>
        </header>

        <main className="admin-content">
          <AdminUserList />
        </main>
      </div>

      <style jsx>{`
        .admin-page-wrapper {
          min-height: calc(100vh - 200px);
          padding: 48px 24px;
          max-width: 1200px;
          margin: 0 auto;
        }

        .admin-header {
          margin-bottom: 32px;
          border-bottom: 1px solid #cbd5e1;
          padding-bottom: 24px;
        }

        .title-block {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 8px;
        }

        .title-block h1 {
          margin: 0;
          font-size: 24px;
          font-weight: 900;
          color: #0f172a;
          text-transform: uppercase;
          letter-spacing: -0.02em;
        }

        .admin-header p {
          margin: 0;
          font-size: 13px;
          color: #64748b;
          font-weight: 500;
        }

        @media (max-width: 768px) {
          .admin-page-wrapper {
            padding: 24px 16px;
          }
        }
      `}</style>
    </AdminLayout>
  )
}