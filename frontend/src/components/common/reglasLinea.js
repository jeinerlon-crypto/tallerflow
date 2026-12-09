import { REFERENCIAS_LAVADORAS, COLORES_PRIMAVERA } from "../../data/mockData";

export const MEDIDAS_ESTANDAR_COLCHON = [
  { idVirtual: "std-sencillo", referencia: "1.00 x 1.90 (Sencillo)" },
  { idVirtual: "std-semidoble", referencia: "1.20 x 1.90 (Semidoble)" },
  { idVirtual: "std-doble", referencia: "1.40 x 1.90 (Doble)" },
  { idVirtual: "std-queen", referencia: "1.60 x 1.90 (Queen)" },
  { idVirtual: "std-king", referencia: "2.00 x 2.00 (King)" },
];

export const SUBCATEGORIAS_OTROS = [
  "Juego de Sábanas Lisas",
  "Sábanas Solas Lisas",
  "Fundas Solas Lisas",
  "Fundas",
  "Pipetas",
  "Delantales",
  "Forro para Moto",
  "Forro para Carro",
  "Otro personalizado",
];

export const nuevaLinea = () => ({
  tipoSeleccionado: "",
  idMaterialSeleccionado: "",
  idProductoSeleccionado: "",
  cantidad: 1,
  colorPersonalizado: "",
  tecnicaAcolchado: "Multiaguja",
  subCategoriaOtros: SUBCATEGORIAS_OTROS[0],
  colorPipeta: COLORES_PRIMAVERA[0],
  detalleLibreOtros: "",
  esSobremedida: false,
  ancho: "",
  largo: "",
  altura: "",
});

export const tiposDeProducto = (productos) => {
  const tipos = [
    ...new Set(productos.map((p) => p && p.tipoProducto).filter(Boolean)),
  ];
  if (!tipos.includes("Otros") && productos.length > 0) tipos.push("Otros");
  return tipos;
};

export const buscarMaterial = (materiales, idMaterial) =>
  materiales?.find(
    (m) =>
      String(m.idMaterial) === String(idMaterial) ||
      String(m.id) === String(idMaterial),
  );

export const actualizarCampoLinea = (linea, campo, valor, materiales) => {
  const nueva = { ...linea, [campo]: valor };

  if (campo === "tipoSeleccionado") {
    nueva.idProductoSeleccionado = "";
    if (valor.toLowerCase().includes("lavadora")) {
      const materialPrimavera = materiales?.find(
        (m) =>
          m.tipoTela?.toLowerCase().includes("primavera") ||
          m.categoria?.toLowerCase().includes("primavera"),
      );
      if (materialPrimavera) {
        nueva.idMaterialSeleccionado = materialPrimavera.idMaterial;
      }
    } else {
      nueva.idMaterialSeleccionado = "";
    }
  } else if (campo === "idMaterialSeleccionado") {
    nueva.idProductoSeleccionado = "";
  }

  return nueva;
};

export const construirLinea = (d, productos, materiales) => {
  const productosDelTipo = productos.filter(
    (p) => p && p.tipoProducto === d.tipoSeleccionado,
  );
  const productoRealBase = productosDelTipo[0] || productos[0];
  const idProductoFinal = productoRealBase?.idProducto;

  const materialSeleccionado = buscarMaterial(
    materiales,
    d.idMaterialSeleccionado,
  );

  const esLavadora = d.tipoSeleccionado.toLowerCase().includes("lavadora");
  const esOtro = d.tipoSeleccionado.toLowerCase() === "otros";

  let textoMaterial = materialSeleccionado
    ? [materialSeleccionado.tipoTela, materialSeleccionado.subtipoMaterial].filter(Boolean).join(" - ")
    : "";

  let textoMedidaRef;

  // Si es "Otros", usamos la subcategoría específica (ej. "Sábanas Solas Lisas", "Fundas", etc.) en lugar de la palabra "Otros"
  // En "Otro personalizado" se muestra lo que el usuario describió a mano
  const detalleLibre = (d.detalleLibreOtros || "").trim();
  const nombreProductoMostrado = esOtro
    ? d.subCategoriaOtros === "Otro personalizado" && detalleLibre
      ? `Otro: ${detalleLibre}`
      : d.subCategoriaOtros
    : d.tipoSeleccionado;

  if (esLavadora) {
    textoMaterial = "Primavera";
    textoMedidaRef = `Modelo: ${d.idProductoSeleccionado || REFERENCIAS_LAVADORAS[0]} | Color: ${d.colorPersonalizado || COLORES_PRIMAVERA[0]}`;
  } else if (esOtro && d.subCategoriaOtros === "Fundas") {
    textoMedidaRef = d.esSobremedida
      ? `Funda Sobremedida (${[d.ancho, d.largo, d.altura].filter(Boolean).join("x")} cm)`
      : "50 x 70 cm (Estándar)";
  } else {
    const medidaVirtualObj = MEDIDAS_ESTANDAR_COLCHON.find(
      (m) => m.idVirtual === d.idProductoSeleccionado,
    );
    textoMedidaRef = medidaVirtualObj
      ? medidaVirtualObj.referencia
      : d.esSobremedida
        ? `${d.ancho} x ${d.largo} x ${d.altura} cm`
        : "";
  }

  // Técnica (acolchado/estampado) y color de fondo entero: se habían dejado de
  // incluir en el texto final, así que lo elegido en el formulario no se guardaba.
  let textoTecnica = "";
  let textoColorFondo = "";
  if (!esLavadora && materialSeleccionado) {
    const textoMat = [materialSeleccionado.categoria, materialSeleccionado.tipoTela, materialSeleccionado.subtipoMaterial]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    if (textoMat.includes("acolchad") || textoMat.includes("estampad")) {
      textoTecnica = `(${d.tecnicaAcolchado || "Multiaguja"})`;
    }
    if (textoMat.includes("fondo entero") && d.colorPersonalizado) {
      textoColorFondo = `Color: ${d.colorPersonalizado}`;
    }
  }

  return {
    cantidad: parseInt(d.cantidad) || 1,
    referencia: [
      `${parseInt(d.cantidad) || 1} ${nombreProductoMostrado}`,
      textoMaterial,
      textoTecnica,
      textoMedidaRef,
      textoColorFondo,
    ]
      .filter(Boolean)
      .join(" - "),
    ancho: d.esSobremedida && d.ancho ? parseFloat(d.ancho) : null,
    largo: d.esSobremedida && d.largo ? parseFloat(d.largo) : null,
    altura: d.esSobremedida && d.altura ? parseFloat(d.altura) : null,
    idProducto: idProductoFinal,
  };
};