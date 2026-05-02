import { ReactNode } from 'react';
import { motion } from 'motion/react';

interface DashboardCardProps {
  title: string;
  icon: ReactNode;
  children: ReactNode;
  onClick?: () => void;
  className?: string;
}

export default function DashboardCard({ title, icon, children, onClick, className }: DashboardCardProps) {
  return (
    <motion.div
      whileHover={onClick ? { y: -4 } : {}}
      whileTap={onClick ? { scale: 0.98 } : {}}
      onClick={onClick}
      className={`bg-white rounded-[32px] p-6 shadow-sm border-2 border-slate-50 ${onClick ? 'cursor-pointer hover:border-blue-100 transition-all' : ''} ${className}`}
    >
      <div className="flex items-center gap-3 mb-5">
        <div className="p-2.5 bg-slate-50 rounded-xl text-slate-900">
          {icon}
        </div>
        <h3 className="text-xl font-black text-slate-900 tracking-tighter">{title}</h3>
      </div>
      <div className="font-medium text-slate-600">
        {children}
      </div>
    </motion.div>
  );
}
