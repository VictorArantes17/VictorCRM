import React from 'react';
import { BarChart3, Github, Globe, Star, Shield, Zap, Users, Heart } from 'lucide-react';
import { Language } from '../types';
import { useT } from '../utils/i18n';

interface AboutPageProps { lang: Language; }

export const AboutPage: React.FC<AboutPageProps> = ({ lang }) => {
  const t = useT(lang);
  const features = lang === 'pt' ? [
    { icon: <Zap size={16} className="text-warning"/>, title: 'Automações', desc: 'Regras IF/THEN automáticas para poupar tempo' },
    { icon: <BarChart3 size={16} className="text-primary"/>, title: 'Pipeline Kanban', desc: 'Arraste e largue negócios entre etapas' },
    { icon: <Users size={16} className="text-secondary"/>, title: 'Colaboração em Equipa', desc: 'Gestão de utilizadores e permissões por cargo' },
    { icon: <Shield size={16} className="text-success"/>, title: '100% Privado', desc: 'Dados armazenados localmente, nunca na cloud' },
    { icon: <Star size={16} className="text-warning"/>, title: 'Totalmente Gratuito', desc: 'Sem planos pagos, sem limitações ocultas' },
    { icon: <Globe size={16} className="text-info"/>, title: 'Bilingue PT/EN', desc: 'Mude de idioma a qualquer momento' },
  ] : [
    { icon: <Zap size={16} className="text-warning"/>, title: 'Automations', desc: 'IF/THEN rules to save time automatically' },
    { icon: <BarChart3 size={16} className="text-primary"/>, title: 'Kanban Pipeline', desc: 'Drag and drop deals between stages' },
    { icon: <Users size={16} className="text-secondary"/>, title: 'Team Collaboration', desc: 'User management and role-based permissions' },
    { icon: <Shield size={16} className="text-success"/>, title: '100% Private', desc: 'Data stored locally, never in the cloud' },
    { icon: <Star size={16} className="text-warning"/>, title: 'Completely Free', desc: 'No paid plans, no hidden limitations' },
    { icon: <Globe size={16} className="text-info"/>, title: 'Bilingual PT/EN', desc: 'Switch language at any time' },
  ];

  return (
    <div className="pb-10 max-w-2xl">
      {/* Hero */}
      <div className="card bg-base-200 mb-6">
        <div className="card-body p-6 text-center">
          <div className="flex justify-center mb-3">
            <div className="bg-primary rounded-2xl p-4">
              <BarChart3 size={40} className="text-primary-content"/>
            </div>
          </div>
          <h1 className="text-2xl font-bold text-base-content">VictorCRM</h1>
          <p className="text-base-content/60 text-sm mt-1">
            {lang==='pt' ? 'O CRM poderoso, gratuito e privado que a sua empresa merece.' : 'The powerful, free and private CRM your business deserves.'}
          </p>
          <div className="flex justify-center gap-2 mt-3">
            <span className="badge badge-success">v1.0.0</span>
            <span className="badge badge-primary">{lang==='pt'?'Código Aberto':'Open Source'}</span>
            <span className="badge badge-ghost">{lang==='pt'?'Gratuito para Sempre':'Free Forever'}</span>
          </div>
        </div>
      </div>

      {/* Features */}
      <h2 className="text-base font-bold text-base-content mb-3">{lang==='pt'?'Funcionalidades':'Features'}</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
        {features.map((f, i) => (
          <div key={i} className="card bg-base-200 shadow-sm">
            <div className="card-body p-3 flex flex-row items-center gap-3">
              <div className="bg-base-300 rounded-lg p-2">{f.icon}</div>
              <div>
                <p className="text-xs font-semibold text-base-content">{f.title}</p>
                <p className="text-xs text-base-content/60">{f.desc}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Compare */}
      <h2 className="text-base font-bold text-base-content mb-3">{lang==='pt'?'Comparação':'Comparison'}</h2>
      <div className="overflow-x-auto rounded-xl border border-base-300 mb-6">
        <table className="table table-sm">
          <thead>
            <tr>
              <th>{lang==='pt'?'Funcionalidade':'Feature'}</th>
              <th className="text-primary">VictorCRM</th>
              <th>Pipedrive</th>
              <th>Salesforce</th>
            </tr>
          </thead>
          <tbody>
            {(lang==='pt' ? [
              ['Preço', 'Gratuito ✅', '€15+/mês/user', '€25+/mês/user'],
              ['Pipeline Kanban', '✅', '✅', '✅'],
              ['Automações', '✅', '✅ (pago)', '✅ (pago)'],
              ['Relatórios', '✅', '✅', '✅'],
              ['Importação CSV', '✅', '✅', '✅'],
              ['Gestão de Equipa', '✅', '✅', '✅'],
              ['Privacidade (local)', '✅', '❌', '❌'],
              ['Sem planos pagos', '✅', '❌', '❌'],
            ] : [
              ['Price', 'Free ✅', '€15+/mo/user', '€25+/mo/user'],
              ['Kanban Pipeline', '✅', '✅', '✅'],
              ['Automations', '✅', '✅ (paid)', '✅ (paid)'],
              ['Reports', '✅', '✅', '✅'],
              ['CSV Import', '✅', '✅', '✅'],
              ['Team Management', '✅', '✅', '✅'],
              ['Privacy (local)', '✅', '❌', '❌'],
              ['No paid plans', '✅', '❌', '❌'],
            ]).map(([feat, vc, pd, sf], i) => (
              <tr key={i}>
                <td className="text-xs">{feat}</td>
                <td className="text-xs font-medium text-primary">{vc}</td>
                <td className="text-xs text-base-content/60">{pd}</td>
                <td className="text-xs text-base-content/60">{sf}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* About creator */}
      <div className="card bg-base-200">
        <div className="card-body p-4">
          <div className="flex items-center gap-2 mb-2">
            <Heart size={16} className="text-error"/>
            <h3 className="font-semibold text-sm text-base-content">{lang==='pt'?'Sobre o Criador':'About the Creator'}</h3>
          </div>
          <p className="text-xs text-base-content/70">
            {lang==='pt'
              ? 'VictorCRM foi criado por Victor Gonçalves como um projeto pessoal para democratizar o acesso a software de CRM profissional. Construído com código aberto, é gratuito para todos, para sempre.'
              : 'VictorCRM was created by Victor Gonçalves as a personal project to democratize access to professional CRM software. Built open-source, it\'s free for everyone, forever.'}
          </p>
          <p className="text-xs text-base-content/50 mt-2">
            {lang==='pt'?'📧 victorgvarantes@gmail.com':'📧 victorgvarantes@gmail.com'}
          </p>
        </div>
      </div>
    </div>
  );
};
