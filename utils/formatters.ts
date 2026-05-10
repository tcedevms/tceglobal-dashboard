/**
 * Format a number as currency (USD)
 */
export const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('fr-FR', { 
      style: 'currency', 
      currency: 'USD',
      maximumFractionDigits: 2
    }).format(value);
  };
  
  /**
   * Format a number with thousands separators
   */
  export const formatNumber = (value: number): string => {
    return new Intl.NumberFormat('fr-FR').format(value);
  };