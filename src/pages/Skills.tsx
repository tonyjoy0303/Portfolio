import { Globe, Database, Cloud, Wrench, Layout, Server, Rocket, Cpu, Layers } from 'lucide-react';
import { motion } from 'motion/react';
import { usePortfolio } from '../context/PortfolioContext';

export default function Skills() {
  const { data } = usePortfolio();
  const frontendStack = data.skillCategories?.find(c => c.id === 'frontend')?.skills || ["React.js", "HTML", "CSS", "JavaScript"];
  const backendList = data.skillCategories?.find(c => c.id === 'backend')?.skills || ["Python", "Node.js", "Django", "REST APIs", "SQL", "MongoDB"];
  const cloudList = data.skillCategories?.find(c => c.id === 'cloud')?.skills || ["AWS EC2", "AWS S3", "AWS Lambda", "AWS Lightsail", "IAM User"];
  const tools = data.skillCategories?.find(c => c.id === 'tools')?.skills || ["Git", "NumPy", "Pandas", "OpenCV", "Scikit-learn", "TensorFlow", "PyTorch", "NLP Basics"];
  const additionalCategories = data.skillCategories?.filter(c => !['frontend', 'backend', 'cloud', 'tools'].includes(c.id)) || [];

  const services = data.services && data.services.length > 0 ? data.services : [
    { id: 'srv-1', icon: 'Globe', title: "AI-Powered Web Apps", desc: "Building web applications that combine practical AI models with user-friendly interfaces and production-ready workflows." },
    { id: 'srv-2', icon: 'Layout', title: "Data Preprocessing", desc: "Preparing image, audio, and tabular data pipelines for reliable model training and accurate inference outcomes." },
    { id: 'srv-3', icon: 'Server', title: "Model Integration", desc: "Integrating machine learning models into full-stack systems using APIs and modular backend services." },
    { id: 'srv-4', icon: 'Rocket', title: "Rapid Prototyping", desc: "Turning ideas into working MVPs quickly with Python, React, and modern full-stack development practices." }
  ];

  return (
    <main id="skills" className="pt-24 pb-24 max-w-[1200px] mx-auto px-4 sm:px-8">
      {/* Header Section */}
      <section className="mb-16 text-center md:text-left">
        <motion.div
           initial={{ opacity: 0, y: 10 }}
           animate={{ opacity: 1, y: 0 }}
        >
          <span className="text-primary font-display text-xs font-semibold uppercase tracking-[0.2em] block mb-1">Capabilities</span>
          <h1 className="font-display text-4xl lg:text-5xl font-extrabold text-on-surface mb-4">Skills & Specialized Services</h1>
          <p className="font-sans text-base text-secondary max-w-xl leading-relaxed">
            A hands-on toolkit focused on AI/ML implementation, data workflows, and full-stack application development.
          </p>
        </motion.div>
      </section>

      {/* Bento Grid Skills */}
      <section className="mb-20">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                staggerChildren: 0.12,
                delayChildren: 0.1,
              },
            },
          }}
          className="grid grid-cols-1 md:grid-cols-12 gap-6"
        >
          {/* Frontend */}
          <motion.div 
            variants={{
              hidden: { opacity: 0, y: 35, scale: 0.96 },
              visible: {
                opacity: 1,
                y: 0,
                scale: 1,
                transition: { type: 'spring', stiffness: 100, damping: 15 },
              },
            }}
            whileHover={{ y: -5, transition: { type: 'spring', stiffness: 400, damping: 25 } }}
            className="md:col-span-8 bg-white dark:bg-gray-800 p-8 rounded-3xl soft-card-shadow border border-gray-100 dark:border-gray-700 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-blue-50 dark:bg-blue-500/10 rounded-2xl flex items-center justify-center text-primary shadow-inner shrink-0">
                  <Cpu size={24} />
                </div>
                <h2 className="font-display text-2xl font-bold">Frontend Development</h2>
              </div>
              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="flex justify-between items-end">
                    <span className="font-display text-sm font-bold text-on-surface">React</span>
                    <span className="text-xs font-semibold text-secondary uppercase tracking-wider">Strong</span>
                  </div>
                  <div className="h-2 w-full bg-surface-container dark:bg-gray-700 rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} whileInView={{ width: '92%' }} className="h-full bg-primary-container rounded-full" transition={{ duration: 1, delay: 0.2 }} />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-end">
                    <span className="font-display text-sm font-bold text-on-surface">CSS</span>
                    <span className="text-xs font-semibold text-secondary uppercase tracking-wider">Intermediate</span>
                  </div>
                  <div className="h-2 w-full bg-surface-container dark:bg-gray-700 rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} whileInView={{ width: '84%' }} className="h-full bg-primary-container rounded-full" transition={{ duration: 1, delay: 0.4 }} />
                  </div>
                </div>
              </div>
            </div>
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: { staggerChildren: 0.05, delayChildren: 0.2 },
                },
              }}
              className="flex flex-wrap gap-2 mt-8"
            >
              {frontendStack.map(skill => (
                <motion.span
                  key={skill}
                  variants={{
                    hidden: { opacity: 0, scale: 0.8 },
                    visible: { opacity: 1, scale: 1 },
                  }}
                  className="px-4 py-1.5 bg-surface-container-low dark:bg-gray-700/60 text-secondary dark:text-gray-300 rounded-full text-xs font-semibold border border-gray-100 dark:border-gray-700 hover:border-primary/30 transition-colors"
                >
                  {skill}
                </motion.span>
              ))}
            </motion.div>
          </motion.div>

          {/* Backend */}
          <motion.div 
            variants={{
              hidden: { opacity: 0, y: 35, scale: 0.96 },
              visible: {
                opacity: 1,
                y: 0,
                scale: 1,
                transition: { type: 'spring', stiffness: 100, damping: 15 },
              },
            }}
            whileHover={{ y: -5, transition: { type: 'spring', stiffness: 400, damping: 25 } }}
            className="md:col-span-4 bg-white dark:bg-gray-800 p-8 rounded-3xl soft-card-shadow border border-gray-100 dark:border-gray-700 flex flex-col"
          >
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-blue-50 dark:bg-blue-500/10 rounded-2xl flex items-center justify-center text-primary shadow-inner shrink-0">
                <Database size={24} />
              </div>
              <h2 className="font-display text-2xl font-bold">Data & Backend</h2>
            </div>
            <motion.ul
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: { staggerChildren: 0.06, delayChildren: 0.15 },
                },
              }}
              className="space-y-4 flex-grow"
            >
              {backendList.map(item => (
                <motion.li
                  key={item}
                  variants={{
                    hidden: { opacity: 0, x: -10 },
                    visible: { opacity: 1, x: 0 },
                  }}
                  className="flex items-center gap-3 text-on-surface-variant text-sm font-medium"
                >
                  <div className="w-2 h-2 bg-primary rounded-full shrink-0" />
                  {item}
                </motion.li>
              ))}
            </motion.ul>
          </motion.div>

          {/* Cloud */}
          <motion.div 
            variants={{
              hidden: { opacity: 0, y: 35, scale: 0.96 },
              visible: {
                opacity: 1,
                y: 0,
                scale: 1,
                transition: { type: 'spring', stiffness: 100, damping: 15 },
              },
            }}
            whileHover={{ scale: 1.015, y: -4, transition: { type: 'spring', stiffness: 350, damping: 20 } }}
            className="md:col-span-4 bg-primary text-white p-8 rounded-3xl shadow-xl shadow-primary/20 relative overflow-hidden flex flex-col justify-between"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-16 -mt-16 pointer-events-none"></div>
            <div>
              <div className="flex items-center gap-4 mb-6 relative z-10">
                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md shrink-0">
                  <Cloud size={24} />
                </div>
                <h2 className="font-display text-2xl font-bold">Cloud & DevOps</h2>
              </div>
              <div className="space-y-4 relative z-10">
                <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                  <motion.div initial={{ width: 0 }} whileInView={{ width: '70%' }} className="h-full bg-white" transition={{ duration: 1 }} />
                </div>
                <p className="text-white/85 text-sm leading-relaxed font-medium">
                  Comfortable deploying and iterating full-stack projects with modern workflows, version control, and AWS cloud services.
                </p>
              </div>
            </div>
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: { staggerChildren: 0.05, delayChildren: 0.2 },
                },
              }}
              className="flex flex-wrap gap-2 pt-6 relative z-10"
            >
              {cloudList.map(skill => (
                <motion.span
                  key={skill}
                  variants={{
                    hidden: { opacity: 0, scale: 0.8 },
                    visible: { opacity: 1, scale: 1 },
                  }}
                  className="px-3 py-1 bg-white/10 text-white rounded-full text-xs font-semibold border border-white/20 hover:bg-white/20 transition-colors"
                >
                  {skill}
                </motion.span>
              ))}
            </motion.div>
          </motion.div>

          {/* Tools */}
          <motion.div 
            variants={{
              hidden: { opacity: 0, y: 35, scale: 0.96 },
              visible: {
                opacity: 1,
                y: 0,
                scale: 1,
                transition: { type: 'spring', stiffness: 100, damping: 15 },
              },
            }}
            whileHover={{ y: -5, transition: { type: 'spring', stiffness: 400, damping: 25 } }}
            className="md:col-span-8 bg-white dark:bg-gray-800 p-8 rounded-3xl soft-card-shadow border border-gray-100 dark:border-gray-700"
          >
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-blue-50 dark:bg-blue-500/10 rounded-2xl flex items-center justify-center text-primary shadow-inner shrink-0">
                <Wrench size={24} />
              </div>
              <h2 className="font-display text-2xl font-bold">Tools & Technologies</h2>
            </div>
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: { staggerChildren: 0.04, delayChildren: 0.15 },
                },
              }}
              className="grid grid-cols-2 sm:grid-cols-4 gap-4"
            >
              {tools.map(tool => (
                <motion.div
                  key={tool}
                  variants={{
                    hidden: { opacity: 0, y: 15, scale: 0.9 },
                    visible: { opacity: 1, y: 0, scale: 1 },
                  }}
                  whileHover={{ scale: 1.05, y: -2 }}
                  className="text-center p-3 rounded-xl border border-gray-100 dark:border-gray-700 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:border-blue-200 dark:hover:border-blue-700 transition-colors text-xs font-semibold text-on-surface-variant cursor-default"
                >
                  {tool}
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Dynamic User-Created Skill Categories */}
        {additionalCategories.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            {additionalCategories.map((cat) => (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                whileHover={{ y: -4, transition: { type: 'spring', stiffness: 400, damping: 25 } }}
                className="bg-white dark:bg-gray-800 p-8 rounded-3xl soft-card-shadow border border-gray-100 dark:border-gray-700 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 bg-blue-50 dark:bg-blue-500/10 rounded-2xl flex items-center justify-center text-primary shadow-inner shrink-0">
                      <Layers size={24} />
                    </div>
                    <h2 className="font-display text-2xl font-bold">{cat.category}</h2>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {cat.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-4 py-1.5 bg-surface-container-low dark:bg-gray-700/60 text-secondary dark:text-gray-300 rounded-full text-xs font-semibold border border-gray-100 dark:border-gray-700 hover:border-primary/30 transition-colors"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* Professional Services */}
      <section>
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="text-primary font-display text-xs font-semibold uppercase tracking-[0.2em]">Solutions</span>
          <h2 className="font-display text-3xl font-bold mt-2">Professional Services</h2>
        </motion.div>
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                staggerChildren: 0.1,
                delayChildren: 0.05,
              },
            },
          }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {services.map((service) => (
            <motion.div 
              key={service.title}
              variants={{
                hidden: { opacity: 0, y: 30, scale: 0.95 },
                visible: {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  transition: { type: 'spring', stiffness: 120, damping: 16 },
                },
              }}
              whileHover={{ y: -6, transition: { type: 'spring', stiffness: 400, damping: 25 } }}
              className="bg-white dark:bg-gray-800 p-6 rounded-3xl soft-card-shadow border border-gray-100 dark:border-gray-700 hover:shadow-xl transition-shadow h-full flex flex-col"
            >
              <div className="w-12 h-12 bg-blue-50 dark:bg-blue-500/10 rounded-2xl flex items-center justify-center mb-6 shadow-inner shrink-0">
                {typeof service.icon === 'string' ? (
                  service.icon === 'Globe' ? <Globe className="text-primary" size={24} /> :
                  service.icon === 'Layout' ? <Layout className="text-primary" size={24} /> :
                  service.icon === 'Server' ? <Server className="text-primary" size={24} /> :
                  <Rocket className="text-primary" size={24} />
                ) : service.icon}
              </div>
              <h3 className="font-display text-lg font-bold mb-3">{service.title}</h3>
              <p className="text-on-surface-variant leading-relaxed text-sm flex-grow">
                {service.desc}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </section>
    </main>
  );
}
