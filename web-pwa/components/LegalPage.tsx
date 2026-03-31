import React, { useState } from 'react';
import { FileText, Shield } from 'lucide-react';
import { Language } from '../types';

interface LegalPageProps { lang: Language; }

export const LegalPage: React.FC<LegalPageProps> = ({ lang }) => {
  const [tab, setTab] = useState<'privacy'|'terms'>('privacy');

  const sections = tab === 'privacy' ? (lang === 'pt' ? [
    { title: '1. Recolha de Dados', content: 'O VictorCRM armazena todos os dados exclusivamente no dispositivo local do utilizador. Não são enviados dados pessoais, comerciais ou de qualquer outra natureza para servidores externos.' },
    { title: '2. Armazenamento Local', content: 'Todos os registos (contactos, negócios, atividades, empresas) são guardados numa base de dados local SQLite no seu dispositivo. Os dados nunca saem do seu controlo.' },
    { title: '3. Sem Rastreamento', content: 'Não utilizamos cookies de rastreamento, analytics de terceiros, ou qualquer sistema de monitorização de comportamento do utilizador.' },
    { title: '4. Segurança de Passwords', content: 'As passwords são armazenadas com hash criptográfico (SHA-256). Nunca armazenamos passwords em texto simples.' },
    { title: '5. Partilha de Dados', content: 'Não vendemos, não arrendamos, nem partilhamos os seus dados com terceiros em nenhuma circunstância.' },
    { title: '6. Direito ao Esquecimento (RGPD)', content: 'Pode apagar todos os seus dados a qualquer momento através das Definições > Dados. O apagamento é imediato e permanente.' },
    { title: '7. Contacto', content: 'Para questões relativas a privacidade: victorgvarantes@gmail.com' },
  ] : [
    { title: '1. Data Collection', content: 'VictorCRM stores all data exclusively on the user\'s local device. No personal, commercial, or other data is transmitted to external servers.' },
    { title: '2. Local Storage', content: 'All records (contacts, deals, activities, companies) are stored in a local SQLite database on your device. Your data never leaves your control.' },
    { title: '3. No Tracking', content: 'We do not use tracking cookies, third-party analytics, or any user behavior monitoring system.' },
    { title: '4. Password Security', content: 'Passwords are stored with cryptographic hash (SHA-256). We never store passwords in plain text.' },
    { title: '5. Data Sharing', content: 'We do not sell, lease, or share your data with third parties under any circumstances.' },
    { title: '6. Right to Erasure (GDPR)', content: 'You can delete all your data at any time through Settings > Data. Deletion is immediate and permanent.' },
    { title: '7. Contact', content: 'For privacy-related inquiries: victorgvarantes@gmail.com' },
  ]) : (lang === 'pt' ? [
    { title: '1. Aceitação', content: 'Ao utilizar o VictorCRM, o utilizador aceita os presentes Termos de Utilização. O software é fornecido "tal como está", sem qualquer garantia expressa ou implícita.' },
    { title: '2. Licença', content: 'O VictorCRM é software de código aberto, gratuito para uso pessoal e comercial sem quaisquer restrições de quantidade de utilizadores, negócios ou dados.' },
    { title: '3. Responsabilidade', content: 'O criador não se responsabiliza por perdas de dados, interrupções de serviço ou danos resultantes do uso do software. O utilizador é responsável por realizar backups regulares dos seus dados.' },
    { title: '4. Alterações', content: 'Estes termos podem ser atualizados em versões futuras do software. As alterações serão comunicadas no changelog da aplicação.' },
    { title: '5. Propriedade Intelectual', content: 'O nome VictorCRM e os materiais associados são propriedade do criador. O código-fonte pode ser utilizado e modificado sob a licença MIT.' },
    { title: '6. Jurisdição', content: 'Estes termos regem-se pela legislação portuguesa e, subsidiariamente, pela legislação da União Europeia.' },
  ] : [
    { title: '1. Acceptance', content: 'By using VictorCRM, the user accepts these Terms of Use. The software is provided "as is," without any express or implied warranty.' },
    { title: '2. License', content: 'VictorCRM is open-source software, free for personal and commercial use without restrictions on number of users, deals, or data.' },
    { title: '3. Liability', content: 'The creator is not responsible for data loss, service interruptions, or damages resulting from software use. Users are responsible for making regular backups.' },
    { title: '4. Changes', content: 'These terms may be updated in future software versions. Changes will be communicated in the application changelog.' },
    { title: '5. Intellectual Property', content: 'The VictorCRM name and associated materials are the creator\'s property. Source code may be used and modified under the MIT license.' },
    { title: '6. Jurisdiction', content: 'These terms are governed by Portuguese law and, subsidiarily, by European Union legislation.' },
  ]);

  return (
    <div className="pb-10 max-w-2xl">
      <div className="flex items-center gap-3 mb-4">
        <FileText size={20} className="text-primary"/>
        <h2 className="text-lg font-bold text-base-content">{lang==='pt'?'Informação Legal':'Legal Information'}</h2>
      </div>

      <div className="tabs tabs-boxed mb-4 w-fit">
        <button className={`tab ${tab==='privacy'?'tab-active':''}`} onClick={()=>setTab('privacy')}>
          <Shield size={14} className="mr-1"/> {lang==='pt'?'Política de Privacidade':'Privacy Policy'}
        </button>
        <button className={`tab ${tab==='terms'?'tab-active':''}`} onClick={()=>setTab('terms')}>
          <FileText size={14} className="mr-1"/> {lang==='pt'?'Termos de Utilização':'Terms of Use'}
        </button>
      </div>

      <div className="card bg-base-200 mb-4">
        <div className="card-body p-4">
          <div className="flex items-center gap-2 mb-3">
            {tab==='privacy'?<Shield size={16} className="text-success"/>:<FileText size={16} className="text-primary"/>}
            <h3 className="font-bold text-sm text-base-content">
              {tab==='privacy' ? (lang==='pt'?'Política de Privacidade':'Privacy Policy') : (lang==='pt'?'Termos de Utilização':'Terms of Use')}
            </h3>
          </div>
          <p className="text-xs text-base-content/50 mb-4">{lang==='pt'?'Última atualização: Março 2026':'Last updated: March 2026'}</p>
          <div className="space-y-4">
            {sections.map((s, i) => (
              <div key={i}>
                <h4 className="font-semibold text-xs text-base-content mb-1">{s.title}</h4>
                <p className="text-xs text-base-content/70 leading-relaxed">{s.content}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* GDPR badge */}
      <div className="card bg-success/10 border border-success/20">
        <div className="card-body p-3 flex flex-row items-center gap-3">
          <Shield size={20} className="text-success shrink-0"/>
          <p className="text-xs text-base-content/70">
            {lang==='pt'
              ? 'Este software foi desenhado com privacidade em primeiro lugar, em conformidade com o RGPD (Regulamento Geral de Proteção de Dados) da União Europeia.'
              : 'This software was designed with privacy-first principles, in compliance with the EU General Data Protection Regulation (GDPR).'}
          </p>
        </div>
      </div>
    </div>
  );
};
