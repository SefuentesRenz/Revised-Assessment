export default function Home() {
  const features = [
    {
      title: 'Customer Management',
      description: 'Add, edit, and manage customer information',
      icon: '👥',
      gradient: 'from-emerald-500 via-teal-500 to-cyan-500',
      bgGradient: 'from-emerald-500/20 to-cyan-500/20'
    },
    {
      title: 'Cashier Management',
      description: 'Track and manage cashier records',
      icon: '💼',
      gradient: 'from-violet-500 via-purple-500 to-fuchsia-500',
      bgGradient: 'from-violet-500/20 to-fuchsia-500/20'
    },
    {
      title: 'Supplier Management',
      description: 'Maintain supplier database and relationships',
      icon: '🏭',
      gradient: 'from-orange-500 via-amber-500 to-yellow-500',
      bgGradient: 'from-orange-500/20 to-yellow-500/20'
    },
    {
      title: 'Product Catalog',
      description: 'Manage products and supplier associations',
      icon: '📦',
      gradient: 'from-pink-500 via-rose-500 to-red-500',
      bgGradient: 'from-pink-500/20 to-red-500/20'
    },
    {
      title: 'Sales Transactions',
      description: 'Process and track sales transactions',
      icon: '🛒',
      gradient: 'from-indigo-500 via-blue-500 to-sky-500',
      bgGradient: 'from-indigo-500/20 to-sky-500/20'
    },
    {
      title: 'Sales Reports',
      description: 'Generate comprehensive sales reports',
      icon: '📊',
      gradient: 'from-fuchsia-500 via-pink-500 to-rose-500',
      bgGradient: 'from-fuchsia-500/20 to-rose-500/20'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto">
      <div className="text-center mb-16 animate-fade-in">
        <h1 className="text-7xl font-black mb-6 leading-tight">
          <span className="bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent drop-shadow-2xl">
            Welcome to Product Sales System
          </span>
        </h1>
        <p className="text-2xl text-purple-100 max-w-3xl mx-auto font-light leading-relaxed">
          A comprehensive solution for managing products, sales, customers, and suppliers
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <div className="glass-card px-6 py-3 rounded-full">
            <span className="text-white font-semibold">✨ Modern Interface</span>
          </div>
          <div className="glass-card px-6 py-3 rounded-full">
            <span className="text-white font-semibold">🚀 Fast & Efficient</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
        {features.map((feature, index) => (
          <div
            key={index}
            className="group glass-card rounded-2xl p-8 hover-lift cursor-pointer transform transition-all duration-500 hover:scale-105"
            style={{
              animationDelay: `${index * 100}ms`
            }}
          >
            <div className={`relative w-20 h-20 bg-gradient-to-br ${feature.bgGradient} rounded-2xl flex items-center justify-center text-4xl mb-6 shadow-xl group-hover:shadow-2xl group-hover:rotate-6 transition-all duration-300`}>
              <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-100 rounded-2xl transition-opacity duration-300`}></div>
              <span className="relative z-10">{feature.icon}</span>
            </div>
            <h3 className={`text-2xl font-bold mb-3 bg-gradient-to-r ${feature.gradient} bg-clip-text text-transparent`}>
              {feature.title}
            </h3>
            <p className="text-gray-600 leading-relaxed">{feature.description}</p>
            <div className="mt-6 flex items-center text-purple-600 font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <span>Explore</span>
              <svg className="w-5 h-5 ml-2 transform group-hover:translate-x-2 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </div>
          </div>
        ))}
      </div>

      <div className="glass-card rounded-2xl p-10 text-center mt-12">
        <h2 className="text-3xl font-bold mb-4 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
          Get Started Today
        </h2>
        <p className="text-gray-600 text-lg mb-6">
          Choose a section from the navigation above to begin managing your business
        </p>
        <div className="flex justify-center gap-4">
          <button className="btn-primary bg-gradient-to-r from-purple-600 to-pink-600">
            View Tutorial
          </button>
          <button className="btn-primary bg-gradient-to-r from-indigo-600 to-blue-600">
            Contact Support
          </button>
        </div>
      </div>
    </div>
  );
}
