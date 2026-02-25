import AWS from 'aws-sdk';

class S3Service {
  constructor() {
    this.s3 = new AWS.S3({
      accessKeyId: process.env.AWS_ACCESS_KEY_ID, // Sua chave de acesso
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY, // Sua chave secreta
      region: process.env.AWS_REGION, // Região do bucket
    });
  }

  /**
   * Obtém a URL pré-assinada para um arquivo no S3
   * @param {string} key - Chave (caminho) do arquivo no bucket
   * @returns {Promise<string>} - URL pré-assinada válida por 24 horas
   */
  async getUrlFileByKey(key) {
    if (!key) {
      throw new Error('Name e key são obrigatórios.');
    }

    const params = {
      Bucket: process.env.AWS_ACCESS_BUCKETNAME,
      Key: key,
      Expires: 24 * 60 * 60, // 24 horas em segundos
    };

    try {
      const url = await this.s3.getSignedUrlPromise('getObject', params);
      return url;
    } catch (error) {
      console.error('Erro ao gerar URL pré-assinada:', error);
      throw new Error('Não foi possível gerar a URL pré-assinada.');
    }
  }
}

export default new S3Service();