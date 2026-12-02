import app from 'flarum/admin/app';
import FormModal from 'flarum/common/components/FormModal';
import Button from 'flarum/common/components/Button';
import Stream from 'flarum/common/utils/Stream';

const trans = (key) => app.translator.trans(`gautambjain-autolink.admin.${key}`);

export default class EditAutolinkModal extends FormModal {
  oninit(vnode) {
    super.oninit(vnode);

    this.autolink = this.attrs.autolink || app.store.createRecord('autolinks');
    this.keyword = Stream(this.autolink.keyword() || '');
    this.link = Stream(this.autolink.link() || '');
  }

  className() {
    return 'EditAutolinkModal Modal--small';
  }

  title() {
    return trans(this.attrs.autolink ? 'modal_edit_title' : 'modal_add_title');
  }

  content() {
    return (
      <div className="Modal-body">
        <div className="Form">
          <div className="Form-group">
            <label>{trans('keyword_label')}</label>
            <input className="FormControl" name="keyword" maxlength="191" required bidi={this.keyword} />
          </div>
          <div className="Form-group">
            <label>{trans('link_label')}</label>
            <input className="FormControl" name="link" type="url" maxlength="2048" required bidi={this.link} />
            <p className="helpText">{trans('link_help')}</p>
          </div>
          <div className="Form-group">
            <Button type="submit" className="Button Button--primary" loading={this.loading}>
              {trans('save_button')}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  onsubmit(e) {
    e.preventDefault();

    this.loading = true;

    this.autolink
      .save({ keyword: this.keyword(), link: this.link().trim() }, { errorHandler: this.onerror.bind(this) })
      .then(() => this.hide())
      .catch(() => {
        this.loading = false;
        m.redraw();
      });
  }
}
