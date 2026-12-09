export const FREE_CONNECTIONS = 3
export const CONNECTION_PRICE_BDT = 20
export const CONNECTION_WHATSAPP = '8801977629936'
export const connectionBalance = value => Number.isInteger(value) && value >= 0 ? value : FREE_CONNECTIONS
