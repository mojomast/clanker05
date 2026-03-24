'use client'

interface Invoice {
  id: string
  client_name: string
  client_email: string
  amount: number
  due_date: string
  status: 'pending' | 'paid' | 'overdue'
  created_at: string
  paid_at: string | null
}

interface InvoiceListProps {
  invoices: Invoice[]
  onStatusChange: (id: string, status: Invoice['status']) => void
  onDelete: (id: string) => void
  onSelect: (invoice: Invoice | null) => void
  selectedInvoice: Invoice | null
}

export function InvoiceList({ invoices, onStatusChange, onDelete, onSelect, selectedInvoice }: InvoiceListProps) {
  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-700',
    paid: 'bg-green-100 text-green-700',
    overdue: 'bg-red-100 text-red-700',
  }

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Client</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Amount</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Due Date</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {invoices.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    No invoices found
                  </td>
                </tr>
              ) : (
                invoices.map((invoice) => (
                  <tr key={invoice.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="font-medium">{invoice.client_name}</div>
                      <div className="text-sm text-gray-500">{invoice.client_email}</div>
                    </td>
                    <td className="px-6 py-4 font-medium">${invoice.amount.toFixed(2)}</td>
                    <td className="px-6 py-4">{invoice.due_date}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs ${statusColors[invoice.status]}`}>
                        {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <select
                          value={invoice.status}
                          onChange={(e) => onStatusChange(invoice.id, e.target.value as Invoice['status'])}
                          className="text-sm border rounded px-2 py-1"
                        >
                          <option value="pending">Pending</option>
                          <option value="paid">Paid</option>
                          <option value="overdue">Overdue</option>
                        </select>
                        <button
                          onClick={() => onSelect(invoice)}
                          className="text-blue-600 hover:underline text-sm"
                        >
                          Details
                        </button>
                        <button
                          onClick={() => onDelete(invoice.id)}
                          className="text-red-600 hover:underline text-sm"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedInvoice && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-semibold">Invoice Details</h3>
              <button
                onClick={() => onSelect(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <span className="text-gray-500">ID:</span>
                <span className="ml-2 font-mono">{selectedInvoice.id}</span>
              </div>
              <div>
                <span className="text-gray-500">Client:</span>
                <span className="ml-2">{selectedInvoice.client_name}</span>
              </div>
              <div>
                <span className="text-gray-500">Email:</span>
                <span className="ml-2">{selectedInvoice.client_email}</span>
              </div>
              <div>
                <span className="text-gray-500">Amount:</span>
                <span className="ml-2">${selectedInvoice.amount.toFixed(2)}</span>
              </div>
              <div>
                <span className="text-gray-500">Due Date:</span>
                <span className="ml-2">{selectedInvoice.due_date}</span>
              </div>
              <div>
                <span className="text-gray-500">Status:</span>
                <span className={`ml-2 px-2 py-1 rounded-full text-xs ${statusColors[selectedInvoice.status]}`}>
                  {selectedInvoice.status}
                </span>
              </div>
              <div>
                <span className="text-gray-500">Created:</span>
                <span className="ml-2">{new Date(selectedInvoice.created_at).toLocaleDateString()}</span>
              </div>
              {selectedInvoice.paid_at && (
                <div>
                  <span className="text-gray-500">Paid On:</span>
                  <span className="ml-2">{new Date(selectedInvoice.paid_at).toLocaleDateString()}</span>
                </div>
              )}
            </div>
            <div className="mt-6 flex gap-2">
              <button
                onClick={() => {
                  onStatusChange(selectedInvoice.id, 'paid')
                  onSelect(null)
                }}
                className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
              >
                Mark as Paid
              </button>
              <button
                onClick={() => {
                  onDelete(selectedInvoice.id)
                  onSelect(null)
                }}
                className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
