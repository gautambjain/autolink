<?php

namespace Gautambjain\Autolink\Api\Resource;

use Gautambjain\Autolink\Autolink;
use Carbon\Carbon;
use Flarum\Api\Context as FlarumContext;
use Flarum\Api\Endpoint;
use Flarum\Api\Resource\AbstractDatabaseResource;
use Flarum\Api\Schema;
use Tobyz\JsonApiServer\Context;

/**
 * @extends AbstractDatabaseResource<Autolink>
 */
class AutolinkResource extends AbstractDatabaseResource
{
    public function type(): string
    {
        return 'autolinks';
    }

    public function model(): string
    {
        return Autolink::class;
    }

    public function endpoints(): array
    {
        return [
            Endpoint\Index::make()->admin(),
            Endpoint\Create::make()->admin(),
            Endpoint\Update::make()->admin(),
            Endpoint\Delete::make()->admin(),
        ];
    }

    public function fields(): array
    {
        return [
            Schema\Str::make('keyword')
                ->requiredOnCreate()
                // Laravel skips other rules on empty strings; this stops an
                // update from blanking the value.
                ->rule('filled')
                ->writable()
                ->maxLength(191)
                ->rule(fn (FlarumContext $context) => $this->uniqueKeyword($context))
                ->set(function (Autolink $autolink, string $value) {
                    $autolink->keyword = Autolink::normalizeKeyword($value);
                }),
            Schema\Str::make('link')
                ->requiredOnCreate()
                // Laravel skips other rules on empty strings; this stops an
                // update from blanking the value.
                ->rule('filled')
                ->writable()
                ->maxLength(2048)
                // Only web addresses: rules out javascript: and data: URLs.
                ->rule('url:http,https'),
            Schema\DateTime::make('createdAt'),
        ];
    }

    public function creating(object $model, Context $context): ?object
    {
        $model->created_at = Carbon::now();

        return $model;
    }

    /**
     * Case-insensitive uniqueness that behaves the same on every database
     * driver, whatever its collation.
     */
    private function uniqueKeyword(FlarumContext $context): \Closure
    {
        $ignoreId = $context->model?->getKey();

        return function (string $attribute, mixed $value, \Closure $fail) use ($ignoreId) {
            if (! is_string($value)) {
                return;
            }

            $wanted = mb_strtolower(Autolink::normalizeKeyword($value));

            $taken = Autolink::query()
                ->when($ignoreId, fn ($query) => $query->where('id', '!=', $ignoreId))
                ->pluck('keyword')
                ->contains(fn (string $keyword) => mb_strtolower($keyword) === $wanted);

            if ($taken) {
                $fail('This keyword already has a link.');
            }
        };
    }
}
