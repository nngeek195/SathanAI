import { adminDb } from "@/lib/firebase-admin";
import { revalidatePath } from "next/cache";

// Server Action to ban a user
async function toggleBanUser(uid: string, currentState: boolean) {
  "use server";
  await adminDb.collection("users").doc(uid).update({ isBanned: !currentState });
  revalidatePath("/admin"); // Refresh the page data
}

export default async function AdminDashboard() {
  // 1. Fetch all users
  const usersSnapshot = await adminDb.collection("users").orderBy("lastActive", "desc").get();
  const users = usersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">SathanAI Command Center</h1>
          <p className="text-gray-500">Total Active Users: {users.length}</p>
        </header>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-100 border-b border-gray-200 text-sm uppercase text-gray-600">
                <th className="p-4">User Email</th>
                <th className="p-4">API Key (Hidden)</th>
                <th className="p-4">Data Usage</th>
                <th className="p-4">Status</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user: any) => {
                const mbUsed = (user.storageUsedBytes || 0) / 1024 / 1024;
                const isOverLimit = mbUsed > 5;

                return (
                  <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="p-4 font-medium">{user.email}</td>
                    <td className="p-4 font-mono text-xs text-gray-400">
                      {user.apiKey ? `...${user.apiKey.slice(-6)}` : "No Key"}
                    </td>
                    <td className="p-4">
                      <span className={isOverLimit ? "text-red-600 font-bold" : "text-green-600"}>
                        {mbUsed.toFixed(2)} MB / 5.00 MB
                      </span>
                    </td>
                    <td className="p-4">
                      {user.isBanned ? (
                        <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-bold">BANNED</span>
                      ) : (
                        <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-bold">ACTIVE</span>
                      )}
                    </td>
                    <td className="p-4 flex gap-2">
                      <form action={toggleBanUser.bind(null, user.id, user.isBanned)}>
                        <button type="submit" className={`px-3 py-1.5 rounded text-xs font-bold text-white ${user.isBanned ? "bg-gray-800" : "bg-red-600"}`}>
                          {user.isBanned ? "Unban User" : "Kickout"}
                        </button>
                      </form>
                      {/* Note: Reading chats requires creating a sub-page (e.g., /admin/user/[id]) that maps through their "chats" subcollection */}
                      <a href={`/admin/user/${user.id}`} className="px-3 py-1.5 rounded text-xs font-bold bg-blue-100 text-blue-700">
                        View Chats
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}