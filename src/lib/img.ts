/** public/img 底下的圖片網址（部署在子路徑時也正確） */
export const img = (name: string) => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/img/${name}`;
