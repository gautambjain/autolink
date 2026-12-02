<?php

use Gautambjain\Autolink\Api\Resource\AutolinkResource;
use Gautambjain\Autolink\Autolink;
use Flarum\Api\Resource;
use Flarum\Api\Schema;
use Flarum\Extend;

return [
    (new Extend\Frontend('forum'))
        ->js(__DIR__.'/js/dist/forum.js')
        ->css(__DIR__.'/less/forum.less'),

    (new Extend\Frontend('admin'))
        ->js(__DIR__.'/js/dist/admin.js')
        ->css(__DIR__.'/less/admin.less'),

    new Extend\Locales(__DIR__.'/locale'),

    // Admin-only CRUD at /api/autolinks.
    new Extend\ApiResource(AutolinkResource::class),

    // Send the keyword list to the forum frontend with the initial payload.
    (new Extend\ApiResource(Resource\ForumResource::class))
        ->fields(fn () => [
            Schema\Arr::make('autolinks')
                ->get(fn () => Autolink::query()->orderBy('id')->get(['keyword', 'link'])->toArray()),
        ]),
];
