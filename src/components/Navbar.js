{/* Distributor Dashboard Link - Only visible to distributors */}
{isDistributor && (
  <div className="relative group">
    <button className="text-white hover:text-primary-light transition px-3 py-2 rounded-md flex items-center">
      <span className="mr-1">Distributor</span>
      <FaChevronDown className="text-xs mt-1" />
    </button>
    <div className="absolute left-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-md shadow-lg overflow-hidden z-10 hidden group-hover:block">
      <div className="py-1">
        <Link href="/dashboard/distributor" className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-700">
          Dashboard
        </Link>
        <Link href="/dashboard/distributor/orders" className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-700">
          Manage Orders
        </Link>
        <Link href="/dashboard/distributor/products/new" className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-700">
          Add New Product
        </Link>
        <Link href="/dashboard/distributor/sample-products" className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-700">
          Sample Products
        </Link>
      </div>
    </div>
  </div>
)} 