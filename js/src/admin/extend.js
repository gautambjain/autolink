import Extend from 'flarum/common/extenders';
import Autolink from '../common/models/Autolink';
import AutolinkPage from './components/AutolinkPage';

export default [new Extend.Store().add('autolinks', Autolink), new Extend.Admin().page(AutolinkPage)];
