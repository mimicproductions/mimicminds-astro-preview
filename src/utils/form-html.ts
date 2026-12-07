import about from '../data/forms/form-b94a1871-1d58-4a4a-babf-b4d7e6c97d0b.json';
import contact from '../data/forms/form-03c03331-5b8e-4ece-9bde-7f6883176a0d.json';
import newsletter from '../data/forms/form-a26d35f2-de30-48e2-9ceb-b278f5a268d8.json';
import {toForm} from '../wix/forms/forms-core';
const schemas = [about,contact,newsletter];
const escape = (v: unknown) => String(v ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export function renderFormFields(body: string) {
 const id=body.match(/data-form-id="([^"]+)"/)?.[1];
 const schema=schemas.find(s=>s.form.id===id);if(!schema)return body;
 const form=toForm(schema.form, value=>String(value||''));
 const fields=form.fields.filter(f=>!f.hidden).map((f,index)=>{
  const key=`enquiry-${id}-${f.target}`;const label=`<label for="${escape(key)}">${escape(f.label)}${f.required?' <span aria-hidden="true">*</span>':''}</label>`;
  const attrs=`id="${escape(key)}" name="${escape(f.target)}" ${f.required?'required':''} aria-describedby="err-${escape(id)}-${escape(f.target)}"`;
  const control=f.control==='textarea'?`<textarea ${attrs} rows="5" placeholder="${escape(f.placeholder)}"></textarea>`:f.control==='select'?`<select ${attrs}><option value="">Please select</option>${f.choices.map(c=>`<option value="${escape(c.value)}">${escape(c.label)}</option>`).join('')}</select>`:`<input ${attrs} type="${f.control==='checkbox'?'checkbox':f.control==='email'?'email':f.control==='phone'?'tel':'text'}" placeholder="${escape(f.placeholder)}">`;
  return `<div class="mm-enquiry-field${index<2&&f.control==='text'?' mm-enquiry-field--half':''}${f.control==='checkbox'?' mm-enquiry-checkbox':''}" data-field="${escape(f.target)}">${label}${control}<p class="mm-field-error" id="err-${escape(id)}-${escape(f.target)}" hidden></p></div>`;
 }).join('');
 return body.replace('<div class="mm-native-fields"></div>',`<div class="mm-native-fields">${fields}</div>`);
}
