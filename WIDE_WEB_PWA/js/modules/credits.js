/* WIDE — module de suivi des ventes à crédit et des remboursements.
   Les créances sont dérivées des ventes existantes : aucune duplication de vente. */
const CreditsModule = {
  _money(n,currency) { return Utils.formatMoney(Number(n)||0,currency || (window.appSettings?.mainCurrency||'CDF')); },
  _displayAmount(s,amount) { return Utils.convertCurrency(Number(amount||0),s.currency||'CDF',window.appSettings?.mainCurrency||'CDF',s.exchangeRate); },
  _balance(s) { return Math.max(0, Number(s.balanceDue != null ? s.balanceDue : (Number(s.total||0)-Number(s.paidAmount||0)))); },
  _status(s) {
    const balance=this._balance(s);
    if(balance<=0.000001) return 'paid';
    if(s.dueDate && new Date(s.dueDate+'T23:59:59') < new Date()) return 'overdue';
    return Number(s.paidAmount||0)>0 ? 'partial' : 'unpaid';
  },
  _label(status) { return ({paid:'Payé',partial:'Partiellement payé',unpaid:'Non payé',overdue:'En retard'})[status]||status; },
  async render(container) {
    const [sales,clients,settings]=await Promise.all([Database.sales.getAll(),Database.clients.getAll(),Database.settings.getAll()]);
    window.appSettings={...(window.appSettings||{}),...settings};
    const credits=sales.filter(s=>s.status!=='cancelled' && (s.isCreditSale===true || (s.isCreditSale==null && this._balance(s)>0)));
    const open=credits.filter(s=>this._balance(s)>0);
    const total=credits.reduce((a,s)=>a+this._displayAmount(s,s.total),0);
    const paid=credits.reduce((a,s)=>a+this._displayAmount(s,s.paidAmount != null?s.paidAmount:Math.max(0,Number(s.total||0)-this._balance(s))),0);
    const due=open.reduce((a,s)=>a+this._displayAmount(s,this._balance(s)),0);
    const debtors=new Set(open.map(s=>String(s.clientId||''))).size;
    const late=open.filter(s=>this._status(s)==='overdue').length;
    const done=credits.filter(s=>this._balance(s)<=0.000001).length;
    const nameFor=s=>{const c=clients.find(c=>String(c.id)===String(s.clientId));return c?.name||s.clientName||'Client non renseigné';};
    container.innerHTML=`
      <section class="credits-page">
        <div class="page-header" style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
          <div><h2>Ventes à crédit</h2><p>Suivi des créances et des remboursements clients</p></div>
          <button class="btn-primary" id="creditsRefresh"><i class="fas fa-sync"></i> Actualiser</button>
        </div>
        <div class="stats-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin:18px 0">
          ${[['Créances initiales',total],['Montants encaissés',paid],['Soldes impayés',due],['Clients débiteurs',debtors],['Crédits en retard',late],['Crédits remboursés',done]].map(([l,v])=>`<div class="stat-card"><span>${l}</span><strong>${typeof v==='number'&&['Clients débiteurs','Crédits en retard','Crédits remboursés'].includes(l)?v:this._money(v)}</strong></div>`).join('')}
        </div>
        <div class="card" style="padding:16px">
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px">
            <input id="creditSearch" type="search" placeholder="Rechercher client ou numéro de vente" style="flex:1;min-width:220px">
            <select id="creditStatus"><option value="">Tous les statuts</option><option value="unpaid">Non payé</option><option value="partial">Partiellement payé</option><option value="paid">Payé</option><option value="overdue">En retard</option></select>
            <input id="creditFrom" type="date" aria-label="Date de début">
            <input id="creditTo" type="date" aria-label="Date de fin">
            <select id="creditSort"><option value="date-desc">Plus récent</option><option value="date-asc">Plus ancien</option><option value="amount-desc">Montant décroissant</option><option value="amount-asc">Montant croissant</option></select>
          </div>
          <div style="overflow:auto"><table class="data-table" style="width:100%;min-width:760px"><thead><tr><th>N° vente</th><th>Client</th><th>Date</th><th>Montant</th><th>Payé</th><th>Solde</th><th>Échéance</th><th>Statut</th><th>Action</th></tr></thead><tbody id="creditsRows"></tbody></table></div>
          <p id="creditsEmpty" style="display:none;text-align:center;padding:24px">Aucune vente à crédit trouvée.</p>
        </div>
      </section>`;
    const draw=()=>{
      const term=(document.getElementById('creditSearch')?.value||'').toLowerCase();
      const status=document.getElementById('creditStatus')?.value||'';
      const from=document.getElementById('creditFrom')?.value||'';
      const to=document.getElementById('creditTo')?.value||'';
      const sort=document.getElementById('creditSort')?.value||'date-desc';
      const rows=credits.filter(s=>{
        const st=this._status(s), hay=`${s.saleNumber||s.id} ${nameFor(s)}`.toLowerCase(), date=String(s.date||'').slice(0,10);
        return hay.includes(term)&&(!status||st===status)&&(!from||date>=from)&&(!to||date<=to);
      }).sort((a,b)=>sort==='date-asc'?new Date(a.date)-new Date(b.date):sort==='amount-asc'?Number(a.total||0)-Number(b.total||0):sort==='amount-desc'?Number(b.total||0)-Number(a.total||0):new Date(b.date)-new Date(a.date));
      const tbody=document.getElementById('creditsRows');
      tbody.innerHTML=rows.map(s=>{const st=this._status(s);return `<tr>
        <td>${this._esc(s.saleNumber||s.id)}</td><td>${this._esc(nameFor(s))}</td><td>${this._esc(Utils.formatDate(s.date,'date'))}</td>
        <td>${this._money(s.total,s.currency||'CDF')}</td><td>${this._money(s.paidAmount != null?s.paidAmount:Math.max(0,Number(s.total||0)-this._balance(s)),s.currency||'CDF')}</td><td><strong>${this._money(this._balance(s),s.currency||'CDF')}</strong></td>
        <td>${s.dueDate?this._esc(s.dueDate):'—'}</td><td><span class="status-badge ${st}">${this._label(st)}</span></td>
        <td><button class="btn-sm btn-primary" data-credit-id="${this._esc(s.id)}">Détails / payer</button></td></tr>`;}).join('');
      document.getElementById('creditsEmpty').style.display=rows.length?'none':'block';
      tbody.querySelectorAll('[data-credit-id]').forEach(b=>b.addEventListener('click',()=>this.showDetail(b.dataset.creditId)));
    };
    document.getElementById('creditSearch').addEventListener('input',draw);
    document.getElementById('creditStatus').addEventListener('change',draw);
    document.getElementById('creditFrom').addEventListener('change',draw);
    document.getElementById('creditTo').addEventListener('change',draw);
    document.getElementById('creditSort').addEventListener('change',draw);
    document.getElementById('creditsRefresh').addEventListener('click',()=>this.render(container));
    draw();
  },
  _esc(v) { return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); },
  async showClientHistory(clientId) {
    const [sales,clients]=await Promise.all([Database.sales.getAll(),Database.clients.getAll()]);
    const client=clients.find(c=>String(c.id)===String(clientId));
    if(!client) return Utils.showToast('Client introuvable','error');
    const rows=sales.filter(s=>String(s.clientId)===String(clientId)).sort((a,b)=>new Date(b.date)-new Date(a.date));
    const settings=await Database.settings.getAll();
    window.appSettings={...(window.appSettings||{}),...settings};
    const total=rows.reduce((n,s)=>n+this._displayAmount(s,s.total),0);
    const paid=rows.reduce((n,s)=>n+this._displayAmount(s,s.paidAmount != null?s.paidAmount:s.total||0),0);
    const debt=rows.reduce((n,s)=>n+this._displayAmount(s,this._balance(s)),0);
    document.getElementById('modalContainer').innerHTML=`<div class="modal-overlay"><div class="modal-content" style="max-width:760px;width:94%;max-height:90vh;overflow:auto;padding:20px">
      <div style="display:flex;justify-content:space-between;gap:10px"><h2>Compte client — ${this._esc(client.name)}</h2><button id="closeClientCredits" class="btn-secondary">Fermer</button></div>
      <p>Achats : <b>${this._money(total,settings.mainCurrency||'CDF')}</b> · Payé : <b>${this._money(paid,settings.mainCurrency||'CDF')}</b> · Dette : <b>${this._money(debt,settings.mainCurrency||'CDF')}</b></p>
      <div style="overflow:auto"><table class="data-table" style="width:100%"><thead><tr><th>Vente</th><th>Date</th><th>Montant</th><th>Payé</th><th>Solde</th><th>Historique</th></tr></thead><tbody>
      ${rows.map(s=>`<tr><td>${this._esc(s.saleNumber||s.id)}</td><td>${this._esc(Utils.formatDate(s.date,'date'))}</td><td>${this._money(s.total,s.currency||'CDF')}</td><td>${this._money(s.paidAmount != null?s.paidAmount:Math.max(0,Number(s.total||0)-this._balance(s)),s.currency||'CDF')}</td><td>${this._money(this._balance(s),s.currency||'CDF')}</td><td><button class="btn-sm btn-primary" data-client-sale="${this._esc(s.id)}">Voir</button></td></tr>`).join('')||'<tr><td colspan="6">Aucun achat enregistré</td></tr>'}
      </tbody></table></div></div></div>`;
    document.getElementById('closeClientCredits').onclick=()=>document.getElementById('modalContainer').innerHTML='';
    document.querySelectorAll('[data-client-sale]').forEach(b=>b.onclick=()=>this.showDetail(b.dataset.clientSale));
  },
  async showDetail(id) {
    const sale=(await Database.sales.getAll()).find(s=>String(s.id)===String(id));
    if(!sale) return Utils.showToast('Créance introuvable','error');
    const clients=await Database.clients.getAll(), client=clients.find(c=>String(c.id)===String(sale.clientId));
    const payments=Array.isArray(sale.payments)?sale.payments:[];
    const balance=this._balance(sale);
    const html=`<div class="modal-overlay"><div class="modal-content" style="max-width:720px;width:94%;max-height:90vh;overflow:auto;padding:22px">
      <div style="display:flex;justify-content:space-between;gap:10px"><h2>Créance ${this._esc(sale.saleNumber||sale.id)}</h2><button id="closeCreditDetail" class="btn-secondary">Fermer</button></div>
      <p><strong>Client :</strong> ${this._esc(client?.name||sale.clientName||'Client non renseigné')}</p>
      <p><strong>Date de vente :</strong> ${this._esc(Utils.formatDate(sale.date,'full'))} · <strong>Échéance :</strong> ${this._esc(sale.dueDate||'Non définie')}</p>
      ${sale.observations?`<p><strong>Observations :</strong> ${this._esc(sale.observations)}</p>`:''}
      <div class="stats-grid" style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">
        <div><small>Montant initial</small><h3>${this._money(sale.total,sale.currency||'CDF')}</h3></div><div><small>Déjà payé</small><h3>${this._money(sale.paidAmount != null?sale.paidAmount:Math.max(0,Number(sale.total||0)-balance),sale.currency||'CDF')}</h3></div><div><small>Solde restant</small><h3>${this._money(balance,sale.currency||'CDF')}</h3></div>
      </div>
      <h3>Historique des paiements</h3><div style="overflow:auto"><table class="data-table" style="width:100%"><thead><tr><th>Date</th><th>Montant</th><th>Mode</th><th>Utilisateur</th><th>Reçu</th></tr></thead><tbody>
      ${payments.map(p=>`<tr><td>${this._esc(Utils.formatDate(p.date,'full'))}</td><td>${this._money(p.amount,sale.currency||'CDF')}</td><td>${this._esc(p.method||'—')}</td><td>${this._esc(p.userName||'—')}</td><td>${this._esc(p.receiptNumber||'—')}</td></tr>`).join('')||'<tr><td colspan="5">Aucun paiement enregistré</td></tr>'}
      </tbody></table></div>
      ${(sale.refunds||[]).length?`<h3>Historique des remboursements sortants</h3><div style="overflow:auto"><table class="data-table" style="width:100%"><thead><tr><th>Date</th><th>Montant</th><th>Mode</th><th>Utilisateur</th></tr></thead><tbody>${sale.refunds.map(r=>`<tr><td>${this._esc(Utils.formatDate(r.date,'full'))}</td><td>${this._money(r.amount,sale.currency||'CDF')}</td><td>${this._esc(r.method||'—')}</td><td>${this._esc(r.userName||'—')}</td></tr>`).join('')}</tbody></table></div>`:''}
      ${balance>0?`<hr><h3>Enregistrer un remboursement</h3><div class="form-group"><label>Montant</label><input id="creditPayAmount" type="number" min="0.01" max="${balance}" step="0.01" value="${balance}"></div><div class="form-group"><label>Mode de paiement</label><select id="creditPayMethod"><option>Espèces</option><option>Mobile Money</option><option>Carte</option><option>Virement</option><option>Autre</option></select></div><button id="creditPaySubmit" class="btn-primary">Enregistrer le remboursement</button>`:''}
    </div></div>`;
    document.getElementById('modalContainer').innerHTML=html;
    document.getElementById('closeCreditDetail').onclick=()=>document.getElementById('modalContainer').innerHTML='';
    document.getElementById('creditPaySubmit')?.addEventListener('click',()=>this.recordPayment(sale.id));
  },
  async recordPayment(id) {
    const amount=Number(document.getElementById('creditPayAmount')?.value);
    const method=document.getElementById('creditPayMethod')?.value;
    const sale=await Database.sales.getById(id);
    if(!sale) return Utils.showToast('Créance invalide','error');
    const balance=this._balance(sale);
    if(!Number.isFinite(amount)||amount<=0||amount>balance+0.000001) return Utils.showToast('Montant invalide ou supérieur au solde','error');
    let res;
    try {
      res = await Database.sales.recordCreditPayment(id, amount, method);
    } catch(e) {
      Utils.showToast('Échec de sauvegarde du paiement : ' + e.message, 'error');
      return;
    }
    const payment = res?.payment || { receiptNumber: `REC-${Date.now()}` };
    const newBalance = res?.balance_due != null ? Number(res.balance_due) : Math.max(0, balance - amount);
    const now=new Date().toISOString(), user=Auth.getCurrentUser();
    Utils.showToast('Remboursement enregistré sur Supabase','success');
    const pageContent = document.getElementById('pageContent');
    if (pageContent && document.getElementById('creditsRows')) {
      await this.render(pageContent);
    }
    await this.showDetail(id);
    const settings=await Database.settings.getAll();
    const businessName=this._esc(settings.businessName||settings.pharmacyName||'WIDE');
    const businessAddress=this._esc(settings.pharmacyAddress||'');
    const businessPhones=this._esc(settings.pharmacyPhones||'');
    const receipt=`<html><meta charset="utf-8"><title>Reçu ${payment.receipt_number || payment.receiptNumber}</title><body style="font:14px Arial;padding:28px"><h2>${businessName}</h2><p>${businessAddress}</p><p>${businessPhones}</p><hr><h3>Reçu de remboursement</h3><p>Reçu : ${payment.receipt_number || payment.receiptNumber}</p><p>Vente : ${this._esc(sale.saleNumber||sale.id)}</p><p>Date : ${Utils.formatDate(now,'full')}</p><p>Montant reçu : <b>${this._money(amount,sale.currency||'CDF')}</b></p><p>Mode : ${this._esc(method)}</p><p>Solde restant : <b>${this._money(newBalance,sale.currency||'CDF')}</b></p><p>Enregistré par : ${this._esc(user?.fullName||user?.username||'Utilisateur')}</p></body></html>`;
    if (window.PrinterManager && PrinterManager.isAutoPrintEnabled()) {
      try {
        await PrinterManager.printPaymentReceipt({ sale, amount, method, newBalance, receiptNumber: payment.receipt_number || payment.receiptNumber, settings });
      } catch (printErr) {
        Utils.showToast('Paiement enregistré, mais impression thermique échouée : ' + printErr.message, 'error');
      }
    } else if(confirm('Imprimer le reçu de remboursement ?')) {
      await Utils.printHtml(receipt);
    }
  }
};
window.CreditsModule=CreditsModule;
