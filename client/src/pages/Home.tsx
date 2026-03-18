import { Link } from 'react-router-dom';
import { PublicLayout } from '../layout/PublicLayout';
import {
    Phone, Mail, MapPin, CheckCircle, Factory, Truck,
    ShieldCheck, Clock, Users, ArrowRight, Droplets, Zap
} from 'lucide-react';
import { motion } from 'framer-motion';

export const Home = () => {
    const fadeInUp = {
        initial: { opacity: 0, y: 40 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: "-50px" },
        transition: { duration: 0.6 }
    };

    const staggerContainer = {
        initial: {},
        whileInView: { transition: { staggerChildren: 0.1 } }
    };

    return (
        <PublicLayout>
            {/* Top Bar */}
            <div className="bg-gradient-to-r from-indigo-900 to-blue-900 text-white text-xs py-2 px-4 hidden md:block">
                <div className="max-w-7xl mx-auto flex justify-between items-center">
                    <div className="flex gap-6">
                        <span className="flex items-center gap-2 text-blue-200">
                            <Phone size={12} /> +91 98765 43210
                        </span>
                        <span className="flex items-center gap-2 text-blue-200">
                            <Mail size={12} /> info@goodwillprocess.com
                        </span>
                    </div>
                    <a
                        href="https://maps.app.goo.gl/36KcSyo3EG88bvxu9?g_st=aw"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-blue-200 hover:text-white transition-colors"
                    >
                        <MapPin size={12} /> Locate Us (Google Maps)
                    </a>
                </div>
            </div>

            {/* Hero Section */}
            <div className="relative min-h-[620px] w-full overflow-hidden">
                <div className="absolute inset-0 z-0">
                    <img
                        src="/photos/slider11.png"
                        alt="Textile Factory"
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 via-slate-900/70 to-slate-900/30" />
                </div>

                <div className="relative z-10 h-full flex items-center min-h-[620px]">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8 }}
                            className="max-w-2xl"
                        >
                            <div className="inline-flex items-center gap-2 bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 text-xs font-semibold px-4 py-1.5 rounded-full mb-6 backdrop-blur-sm">
                                <Droplets className="h-3.5 w-3.5" />
                                Premium Textile Processing Since 1995
                            </div>
                            <h1 className="text-4xl md:text-[3.5rem] font-bold mb-6 leading-tight text-white">
                                Premium Textile{' '}
                                <span className="bg-gradient-to-r from-indigo-400 to-blue-400 bg-clip-text text-transparent">
                                    Dyeing &
                                </span>
                                <br />Processing Services
                            </h1>
                            <p className="text-lg md:text-xl mb-3 text-slate-300 font-medium">
                                Government Compliant • Eco-Friendly • Timely Delivery
                            </p>
                            <p className="text-base mb-10 text-slate-400 max-w-xl leading-relaxed">
                                Your trusted partner for bulk fabric processing with state-of-the-art machinery and Zero Liquid Discharge styling.
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4">
                                <Link
                                    to="/dashboard/catalog"
                                    className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 px-8 rounded-xl text-base transition-all duration-300 shadow-lg shadow-indigo-900/50 hover:-translate-y-0.5"
                                >
                                    <Zap className="h-4 w-4" />
                                    Make Quote
                                </Link>
                                <Link
                                    to="/dashboard"
                                    className="inline-flex items-center justify-center gap-2 bg-white/10 border border-white/30 hover:bg-white hover:text-slate-900 text-white font-bold py-4 px-8 rounded-xl text-base transition-all duration-300 backdrop-blur-sm hover:-translate-y-0.5"
                                >
                                    Your Dashboard
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>

            {/* Trust Strip */}
            <div className="bg-white border-b border-slate-100 py-10 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <motion.div
                        className="grid grid-cols-2 md:grid-cols-4 gap-6"
                        variants={staggerContainer}
                        initial="initial"
                        whileInView="whileInView"
                        viewport={{ once: true }}
                    >
                        {[
                            { icon: ShieldCheck, text: "GST Registered", sub: "Fully Compliant" },
                            { icon: Factory, text: "PCB Approved", sub: "Certified Unit" },
                            { icon: CheckCircle, text: "ISO Certified", sub: "Quality Assured" },
                            { icon: Truck, text: "Pan-India Delivery", sub: "Own Fleet" }
                        ].map((item, index) => (
                            <motion.div
                                key={index}
                                className="flex flex-col items-center text-center p-5 rounded-2xl hover:bg-slate-50 transition-colors group"
                                variants={fadeInUp}
                            >
                                <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center mb-3 group-hover:bg-indigo-100 transition-colors">
                                    <item.icon className="h-7 w-7 text-indigo-600" />
                                </div>
                                <span className="font-bold text-slate-800 text-sm">{item.text}</span>
                                <span className="text-xs text-slate-400 mt-0.5">{item.sub}</span>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </div>

            {/* About Section */}
            <div className="py-20 bg-slate-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col lg:flex-row gap-14 items-center">
                        <motion.div className="lg:w-1/2" {...fadeInUp}>
                            <div className="relative">
                                <img
                                    src="/photos/chattogram-bangladesh-december-012023-dyeing-600nw-2517335749.png"
                                    alt="Dyeing Process"
                                    className="rounded-3xl shadow-2xl w-full h-auto object-cover"
                                />
                                <div className="absolute -bottom-5 -right-5 bg-indigo-600 text-white rounded-2xl p-4 shadow-xl hidden md:flex items-center gap-3">
                                    <div>
                                        <p className="font-bold text-xl leading-none">25+</p>
                                        <p className="text-indigo-200 text-xs">Years Experience</p>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                        <motion.div
                            className="lg:w-1/2"
                            {...fadeInUp}
                            transition={{ delay: 0.2, duration: 0.6 }}
                        >
                            <span className="inline-block bg-indigo-100 text-indigo-700 text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-4">Since 1995</span>
                            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-5 leading-tight">
                                Excellence in<br />Fabric Processing
                            </h2>
                            <p className="text-slate-500 mb-7 text-base leading-relaxed">
                                We are a leading textile processing unit specializing in dyeing, printing, and finishing of all types of fabrics. With over 25 years of experience, we serve major export houses and domestic brands across India.
                            </p>
                            <ul className="space-y-3.5 mb-8">
                                {[
                                    'Capacity of 50 Tonnes per day',
                                    'Advanced Lab for Color Matching',
                                    'Sustainable Chemical Usage'
                                ].map((item, i) => (
                                    <li key={i} className="flex items-center gap-3 text-slate-700 font-medium">
                                        <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                                            <CheckCircle className="h-3.5 w-3.5 text-emerald-600" />
                                        </div>
                                        {item}
                                    </li>
                                ))}
                            </ul>
                            <Link
                                to="/about"
                                className="inline-flex items-center gap-2 text-indigo-600 font-semibold hover:text-indigo-800 transition-colors group"
                            >
                                Learn More About Us
                                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                            </Link>
                        </motion.div>
                    </div>
                </div>
            </div>

            {/* Services Preview */}
            <div className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-14">
                        <span className="inline-block bg-indigo-100 text-indigo-700 text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-4">What We Do</span>
                        <h2 className="text-3xl md:text-4xl font-bold text-slate-900">Our Services</h2>
                        <div className="w-16 h-1 bg-indigo-500 mx-auto mt-4 rounded-full" />
                    </div>
                    <motion.div
                        className="grid grid-cols-1 md:grid-cols-3 gap-8"
                        variants={staggerContainer}
                        initial="initial"
                        whileInView="whileInView"
                        viewport={{ once: true }}
                    >
                        {[
                            {
                                img: '/photos/textile-dyeing-services-500x500.png',
                                title: 'Fabric Dyeing',
                                desc: 'High-quality dyeing for cotton, polyester, viscose, and blends with perfect color consistency.',
                                tag: 'Core Service'
                            },
                            {
                                img: '/photos/6117acf0-7cae-11ef-b00e-19f9c8e8df73.jpg.png',
                                title: 'Digital & Screen Printing',
                                desc: 'Advanced printing solutions with vibrant colors and sharp details for bulk orders.',
                                tag: 'Printing'
                            },
                            {
                                img: '/photos/slider11.png',
                                title: 'Fabric Finishing',
                                desc: 'Softening, compacting, and stenter finishing to ensure perfect fabric feel and dimensions.',
                                tag: 'Finishing',
                                objPos: 'object-right'
                            }
                        ].map((service, i) => (
                            <motion.div
                                key={i}
                                variants={fadeInUp}
                                className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group"
                            >
                                <div className="relative h-52 overflow-hidden">
                                    <img
                                        src={service.img}
                                        alt={service.title}
                                        className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${service.objPos || ''}`}
                                    />
                                    <div className="absolute top-4 left-4">
                                        <span className="bg-white/90 backdrop-blur-sm text-indigo-700 text-xs font-bold px-3 py-1 rounded-full shadow-sm">
                                            {service.tag}
                                        </span>
                                    </div>
                                </div>
                                <div className="p-6">
                                    <h3 className="text-lg font-bold text-slate-900 mb-2">{service.title}</h3>
                                    <p className="text-slate-500 text-sm leading-relaxed">{service.desc}</p>
                                    <Link
                                        to="/services"
                                        className="inline-flex items-center gap-1.5 text-indigo-600 text-sm font-semibold mt-4 hover:gap-2.5 transition-all"
                                    >
                                        Learn more <ArrowRight className="h-3.5 w-3.5" />
                                    </Link>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </div>

            {/* Why Choose Us */}
            <div className="py-20 bg-gradient-to-br from-indigo-900 via-blue-900 to-slate-900 text-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <motion.div className="text-center mb-14" {...fadeInUp}>
                        <span className="inline-block bg-white/10 text-indigo-200 text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-4">Why Us</span>
                        <h2 className="text-3xl md:text-4xl font-bold">Why Industry Leaders Trust Us</h2>
                        <p className="mt-4 text-slate-300 max-w-xl mx-auto">
                            We understand the demands of the textile export market.
                        </p>
                    </motion.div>
                    <motion.div
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
                        variants={staggerContainer}
                        initial="initial"
                        whileInView="whileInView"
                        viewport={{ once: true }}
                    >
                        {[
                            { icon: ShieldCheck, title: "100% Compliant", desc: "Valid PCB, GST, and Factory licenses for hassle-free operations." },
                            { icon: Users, title: "Experienced Team", desc: "A workforce of 200+ skilled technicians and dye-masters." },
                            { icon: Clock, title: "On-Time Delivery", desc: "We strictly adhere to production schedules to meet your export deadlines." },
                            { icon: Truck, title: "Logistics Support", desc: "Own fleet of vehicles for pickup and delivery within the industrial belt." }
                        ].map((item, index) => (
                            <motion.div
                                key={index}
                                className="text-center p-7 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all duration-300 group"
                                variants={fadeInUp}
                            >
                                <div className="mx-auto w-14 h-14 bg-indigo-500/20 border border-indigo-400/30 rounded-2xl flex items-center justify-center mb-5 group-hover:bg-indigo-500/30 transition-colors">
                                    <item.icon className="h-7 w-7 text-indigo-300" />
                                </div>
                                <h3 className="text-lg font-bold mb-2">{item.title}</h3>
                                <p className="text-slate-400 text-sm leading-relaxed">{item.desc}</p>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </div>

            {/* Process Flow */}
            <div className="py-20 bg-slate-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-14">
                        <span className="inline-block bg-indigo-100 text-indigo-700 text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-4">Our Process</span>
                        <h2 className="text-3xl md:text-4xl font-bold text-slate-900">How We Work</h2>
                        <div className="w-16 h-1 bg-indigo-500 mx-auto mt-4 rounded-full" />
                    </div>
                    <div className="relative">
                        <div className="hidden md:block absolute top-8 left-0 w-full h-0.5 bg-gradient-to-r from-indigo-100 via-indigo-300 to-indigo-100 z-0" />
                        <motion.div
                            className="grid grid-cols-1 md:grid-cols-5 gap-6 relative z-10"
                            variants={staggerContainer}
                            initial="initial"
                            whileInView="whileInView"
                            viewport={{ once: true }}
                        >
                            {[
                                { step: 1, title: 'Request Quote', desc: 'Submit your requirements via our portal.' },
                                { step: 2, title: 'Sample Approval', desc: 'We dye a lab dip for your approval.' },
                                { step: 3, title: 'Bulk Production', desc: 'Processing starts immediately after approval.' },
                                { step: 4, title: 'Quality Check', desc: 'Rigorous testing for rubbing & washing fastness.' },
                                { step: 5, title: 'Dispatch', desc: 'Delivered to your location with tracking.' }
                            ].map((item) => (
                                <motion.div
                                    key={item.step}
                                    className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center text-center hover:shadow-md hover:-translate-y-1 transition-all duration-300"
                                    variants={fadeInUp}
                                >
                                    <div className="w-14 h-14 bg-gradient-to-br from-indigo-600 to-blue-700 text-white rounded-2xl flex items-center justify-center font-bold text-xl mb-4 shadow-lg shadow-indigo-200">
                                        {item.step}
                                    </div>
                                    <h3 className="text-base font-bold text-slate-900 mb-1.5">{item.title}</h3>
                                    <p className="text-slate-500 text-sm leading-relaxed">{item.desc}</p>
                                </motion.div>
                            ))}
                        </motion.div>
                    </div>

                    {/* CTA */}
                    <motion.div
                        className="mt-16 text-center bg-gradient-to-br from-indigo-600 to-blue-700 rounded-3xl p-12 shadow-2xl shadow-indigo-200"
                        {...fadeInUp}
                    >
                        <h3 className="text-2xl md:text-3xl font-bold text-white mb-3">Ready to Start Your Order?</h3>
                        <p className="text-indigo-200 mb-8 text-base max-w-md mx-auto">
                            Join hundreds of businesses that trust Good Will Process for premium dyeing services.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Link
                                to="/dashboard/catalog"
                                className="inline-flex items-center justify-center gap-2 bg-white text-indigo-700 font-bold py-3.5 px-8 rounded-xl hover:bg-indigo-50 transition-all shadow-lg"
                            >
                                <Zap className="h-4 w-4" />
                                Get a Quote Now
                            </Link>
                            <Link
                                to="/contact"
                                className="inline-flex items-center justify-center gap-2 bg-white/10 border border-white/30 text-white font-bold py-3.5 px-8 rounded-xl hover:bg-white/20 transition-all"
                            >
                                Contact Us <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Footer */}
            <footer className="bg-slate-900 text-slate-400">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
                        <div>
                            <div className="flex items-center gap-2 mb-4">
                                <img src="/logo.png" alt="Good Will Process" className="h-10 w-auto object-contain" />
                            </div>
                            <p className="text-sm leading-relaxed mb-4">
                                Your trusted partner for quality textile dyeing and finishing services. Committed to sustainability and excellence.
                            </p>
                            <div className="text-xs">
                                <span className="text-slate-300 font-semibold">GSTIN:</span> 5555787GSKBII
                            </div>
                        </div>

                        <div>
                            <h4 className="text-white font-bold mb-4 text-sm uppercase tracking-wider">Quick Links</h4>
                            <ul className="space-y-2.5 text-sm">
                                {[
                                    { to: '/', label: 'Home' },
                                    { to: '/services', label: 'Services' },
                                    { to: '/process', label: 'Our Process' },
                                    { to: '/contact', label: 'Contact' }
                                ].map(link => (
                                    <li key={link.to}>
                                        <Link to={link.to} className="hover:text-white transition-colors flex items-center gap-1.5 group">
                                            <ArrowRight className="h-3 w-3 text-indigo-500 group-hover:translate-x-0.5 transition-transform" />
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div>
                            <h4 className="text-white font-bold mb-4 text-sm uppercase tracking-wider">Contact Us</h4>
                            <ul className="space-y-3 text-sm">
                                <li className="flex items-start gap-3">
                                    <MapPin size={14} className="mt-0.5 flex-shrink-0 text-indigo-400" />
                                    <a
                                        href="https://maps.app.goo.gl/36KcSyo3EG88bvxu9?g_st=aw"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="hover:text-white transition-colors"
                                    >
                                        GOOD WILL PROCESS,<br />
                                        Perundurai Road, Erode/Tirupur,<br />
                                        Tamil Nadu, India.
                                    </a>
                                </li>
                                <li className="flex items-center gap-3">
                                    <Phone size={14} className="text-indigo-400 flex-shrink-0" />
                                    <span>+91 98765 43210</span>
                                </li>
                                <li className="flex items-center gap-3">
                                    <Mail size={14} className="text-indigo-400 flex-shrink-0" />
                                    <span>info@dyeingcompany.com</span>
                                </li>
                            </ul>
                        </div>

                        <div>
                            <h4 className="text-white font-bold mb-4 text-sm uppercase tracking-wider">Business Hours</h4>
                            <ul className="space-y-3 text-sm">
                                <li className="flex justify-between py-2 border-b border-slate-800">
                                    <span>Mon - Sat</span>
                                    <span className="text-white font-medium">9:00 AM – 7:00 PM</span>
                                </li>
                                <li className="flex justify-between py-2">
                                    <span>Sunday</span>
                                    <span className="text-rose-400 font-medium">Holiday</span>
                                </li>
                            </ul>
                        </div>
                    </div>

                    <div className="border-t border-slate-800 mt-12 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
                        <p className="text-xs">© {new Date().getFullYear()} GOOD WILL PROCESS. All rights reserved.</p>
                        <p className="text-xs text-slate-600">Designed with ♥ for the textile industry</p>
                    </div>
                </div>
            </footer>
        </PublicLayout>
    );
};
