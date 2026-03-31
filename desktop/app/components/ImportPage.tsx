import React, { useState } from 'react';
import { Upload, CheckCircle2, AlertCircle } from 'lucide-react';
import { User, Tenant, Language, Contact } from '../types';
import { useT } from '../utils/i18n';
import { esc, genId } from '../utils/helpers';

interface ImportPageProps { currentUser: User; currentOrg: Tenant; lang: Language; }

interface ParsedRow { name:string; email:string; phone:string; company:string; }

export const ImportPage: React.FC<ImportPageProps> = ({ currentUser, currentOrg, lang }) => {
  const t = useT(lang);
  const [csvText, setCsvText] = useState('');
  const [preview, setPreview] = useState<ParsedRow[]>([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [importing, setImporting] = useState(false);
  const [tab, setTab] = useState<'contacts'|'deals'>('contacts');

  function parseCSV(text: string): ParsedRow[] {
    const lines = text.trim().split('\n').filter(l => l.trim());
    if (lines.length < 2) return [];
    const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/['"]/g,''));
    return lines.slice(1).map(line => {
      const cols = line.split(',').map(c => c.trim().replace(/^["']|["']$/g,''));
      const row: any = {};
      headers.forEach((h, i) => { row[h] = cols[i] || ''; });
      return {
        name: row['name'] || row['nome'] || row['full name'] || row['nome completo'] || '',
        email: row['email'] || row['e-mail'] || '',
        phone: row['phone'] || row['telefone'] || row['tel'] || '',
        company: row['company'] || row['empresa'] || row['organization'] || '',
      };
    }).filter(r => r.name || r.email);
  }

  function handlePreview() {
    setError(''); setSuccess('');
    const rows = parseCSV(csvText);
    if (!rows.length) { setError(lang==='pt'?'CSV inválido ou vazio. Verifique o formato.':'Invalid or empty CSV. Check format.'); return; }
    setPreview(rows);
  }

  async function handleImport() {
    if (!preview.length) return;
    setImporting(true); setError(''); setSuccess('');
    let imported = 0;
    for (const row of preview) {
      try {
        const id = genId();
        await window.tasklet.sqlExec(
          `INSERT OR IGNORE INTO crm_contacts (id,name,email,phone,company,organization_id,owner_id,status) VALUES ('${id}','${esc(row.name)}','${esc(row.email)}','${esc(row.phone)}','${esc(row.company)}','${esc(currentOrg.id)}','${esc(currentUser.id)}','lead')`
        );
        imported++;
      } catch(e) { /* skip dupes */ }
    }
    setSuccess(lang==='pt' ? `${imported} contactos importados com sucesso!` : `${imported} contacts imported successfully!`);
    setCsvText(''); setPreview([]); setImporting(false);
  }

  const sampleCSV = `name,email,phone,company\nJohn Smith,john@acme.com,+1555000001,Acme Corp\nSarah Lee,sarah@globex.com,+1555000002,Globex`;
  const sampleCSVPT = `nome,email,telefone,empresa\nJoão Silva,joao@empresa.com,+351910000001,Empresa Lda\nAna Costa,ana@tech.pt,+351920000002,Tech Solutions`;

  return (
    <div className="pb-10 max-w-2xl">
      <h2 className="text-lg font-bold text-base-content mb-2">{t('import.title')}</h2>
      <p className="text-xs text-base-content/50 mb-4">{t('import.desc')}</p>

      <div className="tabs tabs-boxed mb-4 w-fit">
        <button className={`tab ${tab==='contacts'?'tab-active':''}`} onClick={()=>{setTab('contacts');setPreview([]);setCsvText('');}}>
          {lang==='pt'?'Contactos':'Contacts'}
        </button>
        <button className={`tab ${tab==='deals'?'tab-active':''}`} onClick={()=>setTab('deals')}>
          {lang==='pt'?'Negócios (em breve)':'Deals (coming soon)'}
        </button>
      </div>

      {tab === 'deals' && (
        <div className="card bg-base-200 p-6 text-center">
          <p className="text-base-content/50">{lang==='pt'?'Em breve':'Coming soon'}</p>
        </div>
      )}

      {tab === 'contacts' && (
        <>
          {/* Template download */}
          <div className="card bg-base-200 mb-4">
            <div className="card-body p-4">
              <h3 className="font-medium text-sm text-base-content mb-2">{t('import.template')}</h3>
              <p className="text-xs text-base-content/60 mb-2">{lang==='pt'?'Colunas suportadas: nome/name, email, telefone/phone, empresa/company':'Supported columns: name/nome, email, phone/telefone, company/empresa'}</p>
              <div className="mockup-code text-xs p-2 rounded-lg">
                <pre className="text-xs">{lang==='pt'?sampleCSVPT:sampleCSV}</pre>
              </div>
            </div>
          </div>

          {/* CSV input */}
          <div className="form-control mb-4">
            <label className="label label-text text-sm">{t('import.paste')}</label>
            <textarea
              className="textarea textarea-bordered h-36 font-mono text-xs"
              value={csvText}
              onChange={e => { setCsvText(e.target.value); setPreview([]); }}
              placeholder={lang==='pt'?'Cole o CSV aqui...':'Paste your CSV here...'}
            />
          </div>

          {error && <div className="alert alert-error text-sm mb-3"><AlertCircle size={16}/><span>{error}</span></div>}
          {success && <div className="alert alert-success text-sm mb-3"><CheckCircle2 size={16}/><span>{success}</span></div>}

          {/* Preview table */}
          {preview.length > 0 && (
            <div className="mb-4">
              <p className="text-sm font-medium text-base-content mb-2">{lang==='pt'?`${preview.length} registos encontrados`:`${preview.length} records found`}</p>
              <div className="overflow-x-auto rounded-xl border border-base-300 max-h-48">
                <table className="table table-xs">
                  <thead><tr><th>{t('common.name')}</th><th>Email</th><th>{t('common.phone')}</th><th>{t('common.company')}</th></tr></thead>
                  <tbody>
                    {preview.slice(0,10).map((r,i) => (
                      <tr key={i}><td>{r.name}</td><td>{r.email}</td><td>{r.phone}</td><td>{r.company}</td></tr>
                    ))}
                  </tbody>
                </table>
                {preview.length > 10 && <p className="text-xs text-center py-1 text-base-content/50">+{preview.length-10} more</p>}
              </div>
            </div>
          )}

          <div className="flex gap-2">
            <button className="btn btn-outline btn-sm" onClick={handlePreview} disabled={!csvText.trim()}>
              {lang==='pt'?'Pré-visualizar':'Preview'}
            </button>
            {preview.length > 0 && (
              <button className="btn btn-primary btn-sm" onClick={handleImport} disabled={importing}>
                {importing ? <span className="loading loading-spinner loading-xs"/> : <Upload size={14}/>}
                {lang==='pt'?`Importar ${preview.length} contactos`:`Import ${preview.length} contacts`}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
};
