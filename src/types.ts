export type ConfigValue = string | number | boolean | ConfigObject | ConfigArray;
export interface ConfigObject { [key: string]: ConfigValue; }
export type ConfigArray = ConfigValue[];

export interface LoaderOptions {
    configDir?: string; // Caminho para .json e .yaml
    envPrefix?: string; // Prefixo para variáveis de ambiente
    argv?: string[];    // Argumentos de linha de comando
}

export interface GuardOptions {
    schema?: any; // JSON Schema ou Zod schema para validação
    devMode?: boolean; // Modo de desenvolvimento (ignora erros)
    trackUsage?: boolean; // Rastreia o uso das configurações
}