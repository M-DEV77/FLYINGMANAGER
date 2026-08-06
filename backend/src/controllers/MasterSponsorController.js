const { Sponsor } = require('../models');

class MasterSponsorController {
  // List all master sponsors
  async listMaster(req, res) {
    try {
      const sponsors = await Sponsor.findAll({
        where: { is_master: true },
        order: [['createdAt', 'DESC']]
      });
      return res.json(sponsors);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao listar patrocinadores Master.' });
    }
  }

  // Create new master sponsor (SuperAdmin only)
  async createMaster(req, res) {
    try {
      const { nome_social, logo_url, link_social } = req.body;

      if (!nome_social) {
        return res.status(400).json({ error: 'Nome do patrocinador é obrigatório.' });
      }

      const sponsor = await Sponsor.create({
        nome_social,
        logo_url: logo_url || null,
        link_social: link_social || null,
        is_master: true
      });

      return res.status(201).json({ message: 'Patrocinador Master criado com sucesso!', sponsor });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao criar patrocinador Master.' });
    }
  }

  // Update master sponsor (SuperAdmin only)
  async updateMaster(req, res) {
    try {
      const { id } = req.params;
      const { nome_social, logo_url, link_social } = req.body;

      const sponsor = await Sponsor.findOne({ where: { id, is_master: true } });
      if (!sponsor) {
        return res.status(404).json({ error: 'Patrocinador Master não encontrado.' });
      }

      if (nome_social !== undefined) sponsor.nome_social = nome_social;
      if (logo_url !== undefined) sponsor.logo_url = logo_url;
      if (link_social !== undefined) sponsor.link_social = link_social;

      await sponsor.save();

      return res.json({ message: 'Patrocinador Master atualizado com sucesso!', sponsor });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao atualizar patrocinador Master.' });
    }
  }

  // Delete master sponsor (SuperAdmin only)
  async deleteMaster(req, res) {
    try {
      const { id } = req.params;

      const sponsor = await Sponsor.findOne({ where: { id, is_master: true } });
      if (!sponsor) {
        return res.status(404).json({ error: 'Patrocinador Master não encontrado.' });
      }

      await sponsor.destroy();
      return res.json({ message: 'Patrocinador Master excluído com sucesso!' });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: 'Erro ao excluir patrocinador Master.' });
    }
  }
}

module.exports = new MasterSponsorController();
