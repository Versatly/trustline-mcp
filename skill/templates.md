# Templates

- Save only with explicit template-creation authorization: `tl_create {op:"tpl_save", args:{id: envelopeId, name, roles?:["Client","Walker"]}}` keeps the document, fields, signer roles and invoice link (not the people). One role per signer, in signer order.
- List: `tl_read {op:"tpls"}` returns `[{id, name, roles}]`.
- Create a draft from a template only when authorized: `tl_create {op:"tpl_send", args:{template, signers:[{role, name, email}], approval:true}}`. Review the chosen template, populated fields, recipients, and draft with the person. Do not automatically send the draft; only call `tl_send {op:"send", args:{id}}` after the person authorizes that exact send. Never approve on the person's behalf.
