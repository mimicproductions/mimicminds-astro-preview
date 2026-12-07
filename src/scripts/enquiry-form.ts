import { createFormStore, FORM_ERROR } from '../wix/forms/form-store';

for (const root of document.querySelectorAll<HTMLElement>('.mm-branded-enquiry')) {
  const form = root.querySelector<HTMLFormElement>('form')!;
  const fields = root.querySelector<HTMLElement>('.mm-native-fields')!;
  const notice = root.querySelector<HTMLElement>('.mm-form-notice')!;
  const submit = root.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const submitLabel = submit.querySelector('span')!;
  const success = root.querySelector<HTMLElement>('.mm-form-success')!;
  const store = createFormStore({ formId: root.dataset.formId! });
  let signature = '';
  let confirmed = false;

  store.subscribe(() => {
    const state = store.getState();
    const message = String(state.errors[FORM_ERROR] || '');
    notice.textContent = /captcha|verification/i.test(message)
      ? 'Please complete verification using the secure form below. Your details are still here.'
      : /Failed to fetch|NetworkError|Load failed/i.test(message) ? "We couldn't confirm your message. Please try again or open the secure form below." : message;
    if (message && root.classList.contains('mm-restored-enquiry')) notice.textContent = /Failed to fetch|NetworkError|Load failed/i.test(message) ? 'The form could not connect. Please try again, or email info@mimicminds.com.' : message;
    notice.hidden = !message;
    form.setAttribute('aria-busy', String(state.loading));
    submit.disabled = state.loading || !state.form || state.closed;
    submit.setAttribute('aria-busy', String(state.loading));
    submitLabel.textContent = !state.form ? (message ? 'Form unavailable' : 'Loading form…')
      : state.loading ? 'Sending…' : state.form.submitText || 'Send Message';

    if (!state.form) {
      if (message) fields.hidden = true;
      return;
    }
    if (state.closed) {
      fields.hidden = true;
      notice.hidden = false;
      notice.textContent = state.form.disabledMessage || 'This form is not currently accepting enquiries.';
      return;
    }
    if(state.form.fields.some(field=>!['text','email','textarea','phone','url','number','password','checkbox','select'].includes(field.control))){
      fields.hidden=true;submit.disabled=true;notice.hidden=false;notice.textContent='This form needs an additional control. Please contact us through the contact page.';return;
    }
    fields.hidden = false;
    const nextSignature = JSON.stringify(state.form.fields.map(f => [f.target,f.label,f.control,f.required,f.readOnly,f.placeholder]));
    if (signature !== nextSignature) {
      signature = nextSignature;
      fields.replaceChildren();
      for (const [index, field] of state.form.fields.entries()) {
        const wrapper = document.createElement('div');
        wrapper.className = 'mm-enquiry-field' + (index < 2 && field.control === 'text' ? ' mm-enquiry-field--half' : '');
        wrapper.dataset.field = field.target;
        const id = `enquiry-${root.dataset.formId}-${field.target}`;
        const label = document.createElement('label');
        label.htmlFor = id;
        label.append(document.createTextNode(field.label));
        if (field.required) {
          const star = document.createElement('span');
          star.className = 'mm-required';star.textContent = ' *';star.setAttribute('aria-hidden','true');label.append(star);
        }
        const control = field.control === 'textarea' ? document.createElement('textarea') : field.control === 'select' ? document.createElement('select') : document.createElement('input');
        if (control instanceof HTMLSelectElement) {
          const empty = new Option(field.placeholder || 'Please select', ''); control.append(empty);
          for (const choice of field.choices) control.append(new Option(choice.label, choice.value));
        }
        if (control instanceof HTMLInputElement) {
          control.type = field.control === 'checkbox' ? 'checkbox' : field.control === 'email' ? 'email' : field.control === 'number' ? 'number'
            : field.control === 'phone' ? 'tel' : field.control === 'url' ? 'url' : 'text';
          const autocomplete: Record<string,string> = {CONTACTS_FIRST_NAME:'given-name',CONTACTS_LAST_NAME:'family-name',CONTACTS_EMAIL:'email'};
          if (autocomplete[field.identifier]) control.setAttribute('autocomplete',autocomplete[field.identifier]);
        } else if (control instanceof HTMLTextAreaElement) control.rows = 5;
        control.id=id;control.name=field.target;if (!(control instanceof HTMLSelectElement)) control.placeholder=field.placeholder || '';
        control.required=field.required;if (!(control instanceof HTMLSelectElement)) control.readOnly=field.readOnly;control.value=String(state.values[field.target] ?? '');
        if (control instanceof HTMLInputElement && field.control==='checkbox') { control.checked=state.values[field.target]===true; wrapper.classList.add('mm-enquiry-checkbox'); }
        control.setAttribute('aria-describedby',`err-${root.dataset.formId}-${field.target}`);
        control.addEventListener('input',()=>{
          const wasInvalid=Boolean(store.getState().errors[field.target]);
          store.setValue(field.target,control instanceof HTMLInputElement && field.control==='checkbox' ? control.checked : control.value);
          if(wasInvalid)store.validate(field.target);
        });
        control.addEventListener('blur',()=>store.validate(field.target));
        const error=document.createElement('p');error.id=`err-${root.dataset.formId}-${field.target}`;error.className='mm-field-error';error.hidden=true;error.setAttribute('aria-live','polite');
        if(field.hidden)wrapper.hidden=true;
        wrapper.append(label,control,error);fields.append(wrapper);
      }
    }
    for (const wrapper of fields.querySelectorAll<HTMLElement>('[data-field]')) {
      const error = String(state.errors[wrapper.dataset.field!] || '');
      const errorText=wrapper.querySelector<HTMLElement>('.mm-field-error')!;
      errorText.textContent=error;errorText.hidden=!error;
      wrapper.querySelector('input,textarea,select')?.setAttribute('aria-invalid',String(Boolean(error)));
    }
    if (state.outcome) {
      form.hidden=true;success.hidden=false;
      success.querySelector('p')!.textContent=state.outcome.message || 'Thanks, we received your submission.';
      if (!confirmed) { confirmed=true;success.focus(); }
      if (state.outcome.url) window.location.assign(state.outcome.url);
    } else {
      form.hidden=false;success.hidden=true;confirmed=false;
    }
  });
  form.addEventListener('submit',event=>{void store.submit(event);});
  store.start();
  window.addEventListener('pagehide',()=>store.stop(),{once:true});
}
