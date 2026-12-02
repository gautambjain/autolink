import app from 'flarum/admin/app';
import ExtensionPage from 'flarum/admin/components/ExtensionPage';
import Button from 'flarum/common/components/Button';
import LoadingIndicator from 'flarum/common/components/LoadingIndicator';
import extractText from 'flarum/common/utils/extractText';
import EditAutolinkModal from './EditAutolinkModal';

const trans = (key, params) => app.translator.trans(`gautambjain-autolink.admin.${key}`, params);

export default class AutolinkPage extends ExtensionPage {
  oninit(vnode) {
    super.oninit(vnode);

    this.loadingLinks = true;

    app.store
      .find('autolinks')
      .catch(() => {})
      .then(() => {
        this.loadingLinks = false;
        m.redraw();
      });
  }

  content() {
    return (
      <div className="ExtensionPage-settings">
        <div className="container">
          <p className="helpText">{trans('help_text')}</p>
          <Button className="Button Button--primary" icon="fas fa-plus" onclick={() => app.modal.show(EditAutolinkModal)}>
            {trans('add_button')}
          </Button>
          {this.loadingLinks ? <LoadingIndicator /> : this.table()}
        </div>
      </div>
    );
  }

  table() {
    const autolinks = app.store.all('autolinks').sort((a, b) => a.keyword().localeCompare(b.keyword()));

    if (!autolinks.length) return <p>{trans('empty_text')}</p>;

    return (
      <table className="AutolinkTable">
        <thead>
          <tr>
            <th>{trans('keyword_label')}</th>
            <th>{trans('link_label')}</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {autolinks.map((autolink) => (
            <tr key={autolink.id()}>
              <td>{autolink.keyword()}</td>
              <td>
                <a href={autolink.link()} target="_blank" rel="noopener">
                  {autolink.link()}
                </a>
              </td>
              <td className="AutolinkTable-actions">
                <Button className="Button Button--link" onclick={() => app.modal.show(EditAutolinkModal, { autolink })}>
                  {trans('edit_button')}
                </Button>
                <Button className="Button Button--link" onclick={() => this.remove(autolink)}>
                  {trans('delete_button')}
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  remove(autolink) {
    if (!confirm(extractText(trans('delete_confirm', { keyword: autolink.keyword() })))) return;

    autolink.delete().then(() => m.redraw());
  }
}
