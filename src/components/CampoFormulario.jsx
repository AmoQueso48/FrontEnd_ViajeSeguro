export default function CampoFormulario({ campo, valor, cambiar, vehiculos = [] }) {
    const { nombre, etiqueta, tipo, valores, opcional, ...atributos } = campo;
    const comun = { id: nombre, name: nombre, required: !opcional, value: valor ?? '', onChange: e => cambiar(nombre, e.target.value) };
    if (tipo === 'checkbox')
        return <div className="form-check mb-3">
          <input id={nombre} className="form-check-input" type="checkbox" checked={!!valor} onChange={e => cambiar(nombre, e.target.checked)}/>
          <label htmlFor={nombre} className="form-check-label">{etiqueta}</label>
        </div>;
    return <div className="mb-3">
      <label htmlFor={nombre} className="form-label">{etiqueta}</label>
    {tipo === 'select' || tipo === 'vehiculo' ? <select {...comun} className="form-select">
        <option value="">Selecciona</option>
      {tipo === 'vehiculo' ? vehiculos.map(v => <option key={v.id} value={v.id}>{v.patente} · {v.modelo}</option>) : valores.map(v => <option key={v}>{v}</option>)}
    </select> : tipo === 'textarea' ? <textarea {...comun} {...atributos} className="form-control" rows={3}/> : <input {...comun} {...atributos} type={tipo} className="form-control"/>}
  </div>;
}
