export interface IStorage {
  set<T = any>(key: string, value: T): Promise<T>
  get<T = any>(key: string): Promise<T>
  remove(key: string): Promise<undefined>
}
