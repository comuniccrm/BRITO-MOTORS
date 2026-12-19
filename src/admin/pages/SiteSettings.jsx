import React, { useState, useEffect } from 'react';
import { Save, Upload, Trash2, Smartphone, Layout, Type, Image as ImageIcon, Video, Link2, ExternalLink } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { getInstagramEmbedUrl } from '../../lib/media';

const SiteSettings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState('');
  const [settings, setSettings] = useState({
    logo_url: '',
    logo_url_mobile: '',
    logo_size: '150',
    logo_size_mobile: '100', // Initialize mobile size
    hero_bg: '',
    hero_text_1: '',
    hero_text_1_size: '1',
    hero_text_1_color: '#ffffff',
    hero_text_2: '',
    hero_text_2_size: '1',
    hero_text_2_color: '#ffffff',
    hero_text_3: '',
    hero_text_3_size: '1',
    hero_text_3_color: '#ffffff',
    banner_url_mobile: '', // New field for mobile static banner
    whatsapp_number: '',
    primary_color: '#D4AF37',
    footer_text: '',
    cliente_1_foto: '',
    cliente_1_media_type: 'foto',
    cliente_1_video_url: '',
    cliente_1_instagram_url: '',
    cliente_1_nome: 'Ricardo Santos',
    cliente_1_titulo: 'Proprietário de Range Rover Sport',
    cliente_2_foto: '',
    cliente_2_media_type: 'foto',
    cliente_2_video_url: '',
    cliente_2_instagram_url: '',
    cliente_2_nome: 'Juliana Lima',
    cliente_2_titulo: 'Proprietária de Porsche 911',
    cliente_3_foto: '',
    cliente_3_media_type: 'foto',
    cliente_3_video_url: '',
    cliente_3_instagram_url: '',
    cliente_3_nome: 'Marcos Oliveira',
    cliente_3_titulo: 'Proprietário de Mercedes G63',
    contact_address: 'Av. das Nações Unidas, 12551 - SP',
    contact_instagram: 'https://instagram.com',
    contact_facebook: 'https://facebook.com',
    contact_email: 'contato@britomotors.com.br',
    map_iframe_url: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3656.0512270908!2d-46.6945890251!3d-23.6025134789!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x94ce50cb680a6711%3A0x1c8b323c9603058a!2sAv.%20das%20Na%C3%A7%C3%B5es%20Unidas%2C%2012551%20-%20Brooklin%20Novo%2C%20S%C3%A3o%20Paulo%20-%20SP%2C%2004578-903!5e0!3m2!1spt-BR!2sbr!4v1710688000000!5m2!1spt-BR!2sbr'
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('site_settings')
        .select('*');
      
      if (error) throw error;
      
      if (data && data.length > 0) {
        // Create an object from the array of settings
        const settingsObj = {};
        data.forEach(item => {
          settingsObj[item.key] = item.value;
        });
        setSettings(prev => ({ ...prev, ...settingsObj }));
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleFileUpload = async (e, key, options = {}) => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = '';

    try {
      setSaving(true);
      setUploadingKey(key);
      const rawExt = file.name.includes('.') ? file.name.split('.').pop() : (options.isVideo ? 'mp4' : 'jpg');
      const fileExt = rawExt.toLowerCase().replace(/[^a-z0-9]/g, '');
      const fileName = `${key}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${fileExt}`;
      const filePath = `settings/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('images')
        .upload(filePath, file, { upsert: true, contentType: file.type || undefined });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('images')
        .getPublicUrl(filePath);

      setSettings(prev => ({
        ...prev,
        [key]: publicUrl,
        ...(options.extraUpdates || {})
      }));
    } catch (error) {
      console.error('Error uploading file:', error);
      alert(
        options.isVideo
          ? `Erro ao fazer upload do vídeo: ${error.message || 'verifique o tamanho/formato do arquivo (recomendado MP4 até 50MB).'}`
          : `Erro ao fazer upload da imagem: ${error.message || 'tente novamente.'}`
      );
    } finally {
      setSaving(false);
      setUploadingKey('');
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      
      // Prepare settings for upsert
      const upsertData = Object.entries(settings).map(([key, value]) => ({
        key,
        value: value == null ? '' : String(value)
      }));

      const { error } = await supabase
        .from('site_settings')
        .upsert(upsertData, { onConflict: 'key' });

      if (error) throw error;
      alert('Configurações salvas com sucesso!');
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Erro ao salvar configurações');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="admin-loading">Carregando...</div>;

  const sectionStyle = {
    background: 'rgba(255,255,255,0.03)',
    padding: '24px',
    borderRadius: '12px',
    marginBottom: '24px',
    border: '1px solid rgba(255,255,255,0.05)'
  };

  const labelStyle = {
    display: 'block',
    marginBottom: '8px',
    fontSize: '0.875rem',
    fontWeight: '500',
    color: '#9ca3af'
  };

  const inputStyle = {
    width: '100%',
    padding: '10px 12px',
    background: '#0a0a0a',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '8px',
    color: 'white',
    fontSize: '0.95rem',
    outline: 'none',
    transition: 'border-color 0.2s'
  };

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h1>Configurações do Site</h1>
        <button 
          className="admin-btn-primary" 
          onClick={handleSave}
          disabled={saving}
        >
          <Save size={20} />
          {saving ? 'Salvando...' : 'Salvar Alterações'}
        </button>
      </div>

      <div className="admin-grid" style={{ gridTemplateColumns: '1fr' }}>
        {/* Logos Section */}
        <div style={sectionStyle}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <Layout className="text-primary-gold" size={24} />
            <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Logotipos e Identidade</h2>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
            <div>
              <label style={labelStyle}>Logo Principal (Desktop)</label>
              <div style={{ display: 'flex', gap: '10px' }}>
                <input value={settings.logo_url || ''} readOnly style={inputStyle} />
                <label className="admin-btn-secondary" style={{ cursor: 'pointer', whiteSpace: 'nowrap' }}>
                  <Upload size={18} />
                  Upload
                  <input type="file" hidden onChange={e => handleFileUpload(e, 'logo_url')} />
                </label>
              </div>
              <div style={{ marginTop: '10px' }}>
                <label style={labelStyle}>Tamanho da Logo (px)</label>
                <input type="number" value={settings.logo_size || '150'} onChange={e => handleChange('logo_size', e.target.value)} style={inputStyle} />
              </div>
            </div>

            <div>
              <label style={labelStyle}>Logo Mobile (Específico Celular)</label>
              <div style={{ display: 'flex', gap: '10px' }}>
                <input value={settings.logo_url_mobile || ''} readOnly style={inputStyle} />
                <label className="admin-btn-secondary" style={{ cursor: 'pointer', whiteSpace: 'nowrap' }}>
                  <Smartphone size={18} />
                  Upload
                  <input type="file" hidden onChange={e => handleFileUpload(e, 'logo_url_mobile')} />
                </label>
              </div>
              <div style={{ marginTop: '10px' }}>
                <label style={labelStyle}>Tamanho Logo Celular (px)</label>
                <input type="number" value={settings.logo_size_mobile || '100'} onChange={e => handleChange('logo_size_mobile', e.target.value)} style={inputStyle} />
              </div>
            </div>

            <div>
              <label style={labelStyle}>Favicon (Ícone da Aba do Navegador)</label>
              <div style={{ display: 'flex', gap: '10px' }}>
                <input value={settings.favicon_url || ''} readOnly style={inputStyle} placeholder="16x16 / 32x32" />
                <label className="admin-btn-secondary" style={{ cursor: 'pointer', whiteSpace: 'nowrap' }}>
                  <Upload size={18} />
                  Upload
                  <input type="file" hidden onChange={e => handleFileUpload(e, 'favicon_url')} />
                </label>
              </div>
              {settings.favicon_url && <img src={settings.favicon_url} alt="Favicon Preview" style={{ width: '32px', height: '32px', objectFit: 'contain', marginTop: '10px', background: '#ccc', padding: '2px', borderRadius: '4px' }} />}
            </div>
          </div>
        </div>

        {/* Hero Section */}
        <div style={sectionStyle}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <Type className="text-primary-gold" size={24} />
            <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Banner Hero e Textos Dinâmicos</h2>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={labelStyle}>Fundo do Hero (Backup)</label>
            <div style={{ display: 'flex', gap: '10px' }}>
              <input value={settings.hero_bg || ''} readOnly style={inputStyle} />
              <label className="admin-btn-secondary" style={{ cursor: 'pointer', whiteSpace: 'nowrap' }}>
                <Upload size={18} />
                Upload
                <input type="file" hidden onChange={e => handleFileUpload(e, 'hero_bg')} />
              </label>
            </div>
            {settings.banner_url_mobile && <img src={settings.banner_url_mobile} alt="mobile banner" style={{ width: '100%', height: '140px', objectFit: 'cover', borderRadius: '8px', marginTop: '12px' }} />}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 120px', gap: '12px', alignItems: 'end' }}>
            <div>
              <label style={labelStyle}>Texto Alternado 1 (Blur Effect)</label>
              <input value={settings.hero_text_1 || ''} onChange={e => handleChange('hero_text_1', e.target.value)} placeholder="Frase 1" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Tamanho (Título)</label>
              <input type="number" step="0.1" value={settings.hero_text_1_size || '1'} onChange={e => handleChange('hero_text_1_size', e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Cor</label>
              <input type="color" value={settings.hero_text_1_color || '#ffffff'} onChange={e => handleChange('hero_text_1_color', e.target.value)} style={{ ...inputStyle, padding: '2px', height: '38px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 120px', gap: '12px', alignItems: 'end', marginTop: '16px' }}>
            <div>
              <label style={labelStyle}>Texto Alternado 2 (Blur Effect)</label>
              <input value={settings.hero_text_2 || ''} onChange={e => handleChange('hero_text_2', e.target.value)} placeholder="Frase 2" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Tamanho</label>
              <input type="number" step="0.1" value={settings.hero_text_2_size || '1'} onChange={e => handleChange('hero_text_2_size', e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Cor</label>
              <input type="color" value={settings.hero_text_2_color || '#ffffff'} onChange={e => handleChange('hero_text_2_color', e.target.value)} style={{ ...inputStyle, padding: '2px', height: '38px' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 120px', gap: '12px', alignItems: 'end', marginTop: '16px' }}>
            <div>
              <label style={labelStyle}>Texto Alternado 3 (Blur Effect)</label>
              <input value={settings.hero_text_3 || ''} onChange={e => handleChange('hero_text_3', e.target.value)} placeholder="Frase 3" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Tamanho</label>
              <input type="number" step="0.1" value={settings.hero_text_3_size || '1'} onChange={e => handleChange('hero_text_3_size', e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Cor</label>
              <input type="color" value={settings.hero_text_3_color || '#ffffff'} onChange={e => handleChange('hero_text_3_color', e.target.value)} style={{ ...inputStyle, padding: '2px', height: '38px' }} />
            </div>
          </div>

          <div style={{ gridColumn: '1 / -1', marginTop: '20px' }}>
            <label style={labelStyle}>Banner do Hero (Celular - Estático)</label>
            <div style={{ display: 'flex', gap: '10px' }}>
              <input value={settings.banner_url_mobile || ''} readOnly style={inputStyle} />
              <label className="admin-btn-secondary" style={{ cursor: 'pointer', whiteSpace: 'nowrap' }}>
                <Upload size={18} />
                Upload Banner Mobile
                <input type="file" hidden onChange={e => handleFileUpload(e, 'banner_url_mobile')} />
              </label>
            </div>
          </div>
        </div>

        {/* Clientes Satisfeitos Section */}
        <div style={sectionStyle}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <Layout className="text-primary-gold" size={24} />
            <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Clientes Satisfeitos</h2>
          </div>

          {[1, 2, 3].map(num => {
            const mediaType = settings[`cliente_${num}_media_type`] || 'foto';
            const videoUrl = settings[`cliente_${num}_video_url`] || '';
            const instagramUrl = settings[`cliente_${num}_instagram_url`] || '';
            const instagramEmbedUrl = getInstagramEmbedUrl(instagramUrl);
            const isUploadingVideo = uploadingKey === `cliente_${num}_video_url`;
            const isUploadingPhoto = uploadingKey === `cliente_${num}_foto`;

            return (
              <div key={num} style={{ marginBottom: '20px', padding: '15px', backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '15px' }}>
                  <h3 style={{ fontSize: '1rem', color: 'var(--primary-gold)', margin: 0 }}>Cliente {num}</h3>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {[
                      { id: 'foto', label: 'Foto', Icon: ImageIcon },
                      { id: 'video', label: 'Vídeo (Upload)', Icon: Video },
                      { id: 'instagram', label: 'Instagram', Icon: Link2 },
                    ].map(({ id, label, Icon }) => {
                      const active = mediaType === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => handleChange(`cliente_${num}_media_type`, id)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '6px 12px',
                            borderRadius: '6px',
                            border: active ? '1px solid #D4AF37' : '1px solid rgba(255,255,255,0.1)',
                            background: active ? 'rgba(212,175,55,0.18)' : 'rgba(255,255,255,0.03)',
                            color: active ? '#D4AF37' : 'rgba(255,255,255,0.6)',
                            fontSize: '0.78rem',
                            fontWeight: active ? 600 : 400,
                            cursor: 'pointer'
                          }}
                        >
                          <Icon size={14} /> {label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '15px' }}>
                  <div>
                    <label style={labelStyle}>Nome</label>
                    <input value={settings[`cliente_${num}_nome`] || ''} onChange={e => handleChange(`cliente_${num}_nome`, e.target.value)} style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Título / Descrição</label>
                    <input value={settings[`cliente_${num}_titulo`] || ''} onChange={e => handleChange(`cliente_${num}_titulo`, e.target.value)} style={inputStyle} />
                  </div>
                </div>

                {/* Foto / Capa */}
                <div style={{ marginBottom: mediaType === 'foto' ? '6px' : '15px' }}>
                  <label style={labelStyle}>
                    {mediaType === 'video' ? 'Foto de Capa do Vídeo (opcional)' : 'Foto do Cliente'}
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    {settings[`cliente_${num}_foto`] && (
                      <img 
                        src={settings[`cliente_${num}_foto`]} 
                        alt={`Cliente ${num} Preview`} 
                        style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--primary-gold)' }} 
                      />
                    )}
                    <div style={{ flex: 1 }}>
                      <input value={settings[`cliente_${num}_foto`] || ''} onChange={e => handleChange(`cliente_${num}_foto`, e.target.value)} placeholder="URL da imagem ou faça upload" style={{...inputStyle, marginBottom: 0}} />
                    </div>
                    <label className="admin-btn-secondary" style={{ cursor: 'pointer', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '5px', padding: '8px 15px' }}>
                      <Upload size={18} /> {isUploadingPhoto ? 'Enviando...' : 'Upload'}
                      <input type="file" accept="image/*" hidden disabled={saving} onChange={e => handleFileUpload(e, `cliente_${num}_foto`)} />
                    </label>
                  </div>
                </div>

                {/* Upload / URL de Vídeo */}
                {mediaType === 'video' && (
                  <div style={{ marginTop: '12px', padding: '14px', borderRadius: '8px', background: 'rgba(212,175,55,0.04)', border: '1px solid rgba(212,175,55,0.18)' }}>
                    <label style={labelStyle}>Vídeo do Cliente (MP4, WebM ou MOV)</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <div style={{ flex: 1, minWidth: '220px' }}>
                        <input
                          value={videoUrl}
                          onChange={e => handleChange(`cliente_${num}_video_url`, e.target.value)}
                          placeholder="Faça upload do vídeo ou cole o link direto (.mp4)"
                          style={{ ...inputStyle, marginBottom: 0 }}
                        />
                      </div>
                      <label className="admin-btn-secondary" style={{ cursor: saving ? 'not-allowed' : 'pointer', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 15px' }}>
                        <Upload size={18} /> {isUploadingVideo ? 'Enviando vídeo...' : 'Upload Vídeo'}
                        <input
                          type="file"
                          accept="video/*"
                          hidden
                          disabled={saving}
                          onChange={e =>
                            handleFileUpload(e, `cliente_${num}_video_url`, {
                              isVideo: true,
                              extraUpdates: { [`cliente_${num}_media_type`]: 'video' }
                            })
                          }
                        />
                      </label>
                      {videoUrl && (
                        <button
                          type="button"
                          onClick={() => handleChange(`cliente_${num}_video_url`, '')}
                          title="Remover vídeo"
                          style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', color: '#ff6b6b', padding: '8px 12px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                    {videoUrl && (
                      <div style={{ marginTop: '12px', maxWidth: '240px', borderRadius: '10px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.12)', background: '#000' }}>
                        <video
                          src={videoUrl}
                          poster={settings[`cliente_${num}_foto`] || undefined}
                          controls
                          playsInline
                          muted
                          preload="metadata"
                          style={{ width: '100%', display: 'block', maxHeight: '320px', objectFit: 'cover' }}
                        />
                      </div>
                    )}
                    <p style={{ margin: '8px 0 0', fontSize: '0.75rem', color: '#888' }}>
                      Clique em <strong>Salvar Alterações</strong> no topo para publicar no site.
                    </p>
                  </div>
                )}

                {/* Link do Instagram */}
                {mediaType === 'instagram' && (
                  <div style={{ marginTop: '12px', padding: '14px', borderRadius: '8px', background: 'rgba(212,175,55,0.04)', border: '1px solid rgba(212,175,55,0.18)' }}>
                    <label style={labelStyle}>Link do Vídeo no Instagram (Reel, Post ou TV)</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <div style={{ flex: 1, minWidth: '220px' }}>
                        <input
                          value={instagramUrl}
                          onChange={e => handleChange(`cliente_${num}_instagram_url`, e.target.value)}
                          placeholder="https://www.instagram.com/reel/CODIGO/"
                          style={{ ...inputStyle, marginBottom: 0 }}
                        />
                      </div>
                      {instagramUrl && (
                        <>
                          <a
                            href={instagramUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="admin-btn-secondary"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 12px', textDecoration: 'none', whiteSpace: 'nowrap' }}
                          >
                            <ExternalLink size={16} /> Abrir
                          </a>
                          <button
                            type="button"
                            onClick={() => handleChange(`cliente_${num}_instagram_url`, '')}
                            title="Remover link"
                            style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', color: '#ff6b6b', padding: '8px 12px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                          >
                            <Trash2 size={16} />
                          </button>
                        </>
                      )}
                    </div>
                    {instagramUrl && !instagramEmbedUrl && (
                      <p style={{ margin: '8px 0 0', fontSize: '0.78rem', color: '#fbbf24' }}>
                        Link inválido. Cole a URL de um Reel, Post ou TV do Instagram (ex: instagram.com/reel/...)
                      </p>
                    )}
                    {instagramEmbedUrl && (
                      <div style={{ marginTop: '12px' }}>
                        <p style={{ margin: '0 0 8px', fontSize: '0.75rem', color: '#4ade80' }}>
                          Link válido! Pré-visualização abaixo (clique em <strong>Salvar Alterações</strong> no topo para publicar no site).
                        </p>
                        <div style={{ maxWidth: '320px', borderRadius: '10px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.12)', background: '#000' }}>
                          <iframe
                            src={instagramEmbedUrl}
                            title={`Instagram Cliente ${num}`}
                            loading="lazy"
                            allow="autoplay; encrypted-media; picture-in-picture"
                            allowFullScreen
                            style={{ width: '100%', height: '420px', border: 0, display: 'block', background: '#000' }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Contact & Footer */}
        <div style={sectionStyle}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <Smartphone className="text-primary-gold" size={24} />
            <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Contato e Rodapé</h2>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
            <div>
              <label style={labelStyle}>WhatsApp (Ex: 5511999999999)</label>
              <input value={settings.whatsapp_number || ''} onChange={e => handleChange('whatsapp_number', e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Texto do Rodapé</label>
              <input value={settings.footer_text || ''} onChange={e => handleChange('footer_text', e.target.value)} style={inputStyle} />
            </div>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginTop: '20px' }}>
            <div>
              <label style={labelStyle}>Endereço Físico</label>
              <input value={settings.contact_address || ''} onChange={e => handleChange('contact_address', e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Email de Contato</label>
              <input value={settings.contact_email || ''} onChange={e => handleChange('contact_email', e.target.value)} style={inputStyle} />
            </div>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginTop: '20px' }}>
            <div>
              <label style={labelStyle}>Link do Instagram</label>
              <input value={settings.contact_instagram || ''} onChange={e => handleChange('contact_instagram', e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Link do Facebook</label>
              <input value={settings.contact_facebook || ''} onChange={e => handleChange('contact_facebook', e.target.value)} style={inputStyle} />
            </div>
          </div>

          <div style={{ marginTop: '20px' }}>
            <label style={labelStyle}>Mapa (Pode colar o link do Google Maps, código Embed, ou apenas digitar o Endereço/Nome da Loja!)</label>
            <input value={settings.map_iframe_url || ''} onChange={e => handleChange('map_iframe_url', e.target.value)} placeholder="Ex: Brito Motors, Campo Grande - MS" style={inputStyle} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SiteSettings;

