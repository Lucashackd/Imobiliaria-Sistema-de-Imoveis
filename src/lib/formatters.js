// Função para converter Firestore Timestamp ou string para Date
export const toDate = (value) => {
  if (!value) return null;
  if (typeof value === "object" && value.seconds) {
    return new Date(value.seconds * 1000);
  }
  return new Date(value);
};

// Função para converter para data/hora de Brasília (GMT-3)
export const toBrasiliaDate = (value) => {
  const date = toDate(value);
  if (!date) return null;
  // Ajusta para GMT-3 (Brasília)
  // Se já estiver em GMT-3, não altera
  // Se vier UTC, subtrai 3 horas
  // Atenção: Date no JS é sempre local, mas Firestore geralmente UTC
  return new Date(date.getTime() - 3 * 60 * 60 * 1000);
};
// Função para formatar valores monetários
export const FormatCurrency = (value) => {
  if (value >= 1000000) {
    const millions = (value / 1000000).toFixed(1);
    return `R$ ${millions}M`;
  } else if (value >= 1000) {
    const thousands = (value / 1000).toFixed(1);
    return `R$ ${thousands}K`;
  } else {
    return `R$ ${value.toLocaleString("pt-BR")}`;
  }
};

// Função para formatar valores percentuais no padrão brasileiro
export const FormatPercentual = (value) => {
  if (typeof value !== "number" || isNaN(value)) return "0%";
  // Máximo de duas casas decimais, separador vírgula
  return `${value.toLocaleString("pt-BR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}%`;
};

// Função para formatar telefone no padrão brasileiro
export const FormatPhone = (value) => {
  if (!value) return "";

  // Remove todos os caracteres não numéricos
  let cleanPhone = value.replace(/\D/g, "");

  // Limita o número máximo de dígitos
  cleanPhone = cleanPhone.slice(0, 11);

  // Aplica formatação baseada no tamanho
  if (cleanPhone.length <= 2) {
    return cleanPhone;
  } else if (cleanPhone.length <= 6) {
    return cleanPhone.replace(/(\d{2})(\d{0,4})/, "($1) $2");
  } else if (cleanPhone.length <= 10) {
    // Telefone fixo: (11) 1234-5678
    return cleanPhone.replace(/(\d{2})(\d{4})(\d{0,4})/, "($1) $2-$3");
  } else {
    // Celular: (11) 91234-5678 (máximo 11 dígitos)
    return cleanPhone.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3");
  }
};

// Função para extrair apenas números do telefone
export const CleanPhone = (value) => {
  if (!value) return "";
  return value.replace(/\D/g, "");
};

// Função para formatar CPF no padrão brasileiro
export const FormatCPF = (value) => {
  if (!value) return "";

  // Remove todos os caracteres não numéricos
  let cleanCPF = value.replace(/\D/g, "");

  // Limita a 11 dígitos
  cleanCPF = cleanCPF.slice(0, 11);

  // Aplica formatação baseada no tamanho
  if (cleanCPF.length <= 3) {
    return cleanCPF;
  } else if (cleanCPF.length <= 6) {
    return cleanCPF.replace(/(\d{3})(\d{0,3})/, "$1.$2");
  } else if (cleanCPF.length <= 9) {
    return cleanCPF.replace(/(\d{3})(\d{3})(\d{0,3})/, "$1.$2.$3");
  } else {
    return cleanCPF.replace(/(\d{3})(\d{3})(\d{3})(\d{0,2})/, "$1.$2.$3-$4");
  }
};

// Função para extrair apenas números do CPF
export const CleanCPF = (value) => {
  if (!value) return "";
  return value.replace(/\D/g, "");
};

// Função para validar CPF
export const ValidateCPF = (cpf) => {
  if (!cpf) return false;

  // Remove formatação
  const cleanCPF = CleanCPF(cpf);

  // Verifica se tem 11 dígitos
  if (cleanCPF.length !== 11) return false;

  // Verifica se todos os dígitos são iguais
  if (/^(\d)\1{10}$/.test(cleanCPF)) return false;

  // Validação do primeiro dígito verificador
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(cleanCPF.charAt(i)) * (10 - i);
  }
  let remainder = sum % 11;
  let digit1 = remainder < 2 ? 0 : 11 - remainder;

  if (digit1 !== parseInt(cleanCPF.charAt(9))) return false;

  // Validação do segundo dígito verificador
  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(cleanCPF.charAt(i)) * (11 - i);
  }
  remainder = sum % 11;
  let digit2 = remainder < 2 ? 0 : 11 - remainder;

  return digit2 === parseInt(cleanCPF.charAt(10));
};
