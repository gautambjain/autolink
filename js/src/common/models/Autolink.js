import Model from 'flarum/common/Model';

export default class Autolink extends Model {
  keyword() {
    return Model.attribute('keyword').call(this);
  }

  link() {
    return Model.attribute('link').call(this);
  }

  createdAt() {
    return Model.attribute('createdAt', Model.transformDate).call(this);
  }
}
