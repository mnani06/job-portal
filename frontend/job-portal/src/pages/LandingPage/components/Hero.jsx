import { motion } from "framer-motion";
import { Search, ArrowRight, Users, Building2, TrendingUp } from "lucide-react";
import { useNavigate } from "react-router-dom";


const Hero = () => {
    const isAuthenticated = true;
    const user = { fullName: "John Doe", role: "employer" };
    const navigate = useNavigate()

    const stats = [
        { icon: Users, label: 'Active Users', value: '2.4M+' },
        { icon: Building2, label: 'Companies', value: '50K+' },
        { icon: TrendingUp, label: 'Jobs Posted', value: '150K+'}
    ];
  return (
    <section className="pt-24 pb-16 bg-white min-h-screen flex items-center">
        <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
                {/*Content*/}
                <motion.h1
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight pt-10">
                        Find Your Dream Job or
                    <span className="block bg-linear-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mt-2">Perfect Candidate</span>
                </motion.h1>

                <motion.h2
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="text-xl md:text-xl text-gray-600 mb-12 max-w-2xl mx-auto leading-relaxed">
                    Discover opportunities that match your skills and career goals.
                    Connect with top employers and talented professionals in one place.
                    Your next career move or perfect hire is just a click away.
                </motion.h2>

                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.4 }}
                    className="flex flex-col sm:flex-col gap-4 justify-center items-center mb-16">
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="group bg-linear-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl font-semibold py-4 px-8 rounded-lg flex items-center space-x-2"
                        onClick={() => navigate('/find-jobs')}>
                        <Search className="w-5 h-5" />
                        <span>Find Jobs</span>
                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </motion.button>

                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="bg-white border-2 border-gray-200 text-gray-700 px-8 py-4 rounded-xl font-semibold text-lg hover:border-gray-300 hover:bg-gray-50 transition-all duration-300 shadow-sm hover:shadow-md "
                        onClick={() => navigate( isAuthenticated && user?.role === "employer" ? "/employer-dashboard" : "/login" )}
                    >Post a Job
                    </motion.button>
                </motion.div>

                    {/*Stats*/}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.6 }}
                        className="grid grid-cols-1 md:grid-cols-3 gap-8 justify-center max-w-2xl mx-auto"
                    >
                        {stats.map((stat, index) => (
                            <motion.div key={index} 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.8 + index * 0.1 }}
                            className="flex flex-col items-center space-y-2 p-4 rounded-xl hover:bg-gray-50 transition-colors"
                            >
                                <div className="w-12 h-12 bg-linear-to-r from-blue-100 to-purple-100 rounded-xl flex items-center justify-center mb-2">
                                    <stat.icon className="w-6 h-6 text-blue-600" />
                                </div>
                                <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                                <div className="text-sm text-gray-600 font-medium">{stat.label}</div>
                            </motion.div>
                        ))}
                </motion.div>
            </div>
        </div>

        {/*Illustration - Optional*/}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-20 left-10 w-32 h-32 bg-blue-100 rounded-full blur-3xl opacity-30" />
            <div className="absolute bottom-20 right-10 w-40 h-40 bg-purple-100 rounded-full blur-3xl opacity-30" />
            <div className="absolute top-1/2 bottom-1/2 transform -translate-y-1/2 w-96 h-96 bg-linear-to-r from-blue-100 to-purple-100 rounded-full blur-3xl opacity-20" />
        </div>
    </section>
  )
}

export default Hero
